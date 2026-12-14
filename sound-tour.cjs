// Real-time audio pass against the shipped bundle or an extracted itch.io ZIP.
// On a software GPU use AUDIO_ONLY=1 to skip rasterization. tour.cjs checks visuals.
const {chromium}=require('playwright')
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path')
const root=process.argv[2]||__dirname
;(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:360,height:640},hasTouch:true,isMobile:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error'||m.text().includes('Could not load'))errors.push(m.text())})
  let offline=false
  await page.route('**/*',route=>{
   const u=new URL(route.request().url())
   if(offline||u.hostname!=='game.test'){errors.push(u.href);return route.abort()}
   return route.fulfill({path:path.join(root,u.pathname==='/'?'index.html':u.pathname)})
  })
  await page.addInitScript(skip=>{
   if(skip)for(const key of ['drawArrays','drawElements','drawElementsInstanced','drawArraysInstanced'])
    WebGL2RenderingContext.prototype[key]=()=>{}
   const labels=new WeakMap(),events=[],data=[]
   window.audit={events}
   const read=Response.prototype.arrayBuffer,decode=OfflineAudioContext.prototype.decodeAudioData
   Response.prototype.arrayBuffer=async function(){
    const b=await read.call(this)
    labels.set(b,this.url.split('/').pop().replace('.mp3',''))
    return b
   }
   OfflineAudioContext.prototype.decodeAudioData=async function(b){
    const result=await decode.call(this,b);labels.set(result,labels.get(b));return result
   }
   const create=AudioContext.prototype.createBufferSource,connect=AudioNode.prototype.connect
   AudioNode.prototype.connect=function(to,...rest){
    if(to===this.context.destination&&!audit.recorder){
     const out=this.context.createMediaStreamDestination()
     connect.call(this,out)
     const rec=new MediaRecorder(out.stream,{mimeType:'audio/webm;codecs=opus'})
     rec.ondataavailable=e=>data.push(e.data)
     rec.start(500)
     audit.recorder=rec
     audit.finish=()=>new Promise(resolve=>{
      rec.onstop=()=>{
       const file=new FileReader()
       file.onload=()=>resolve(file.result.split(',')[1])
       file.readAsDataURL(new Blob(data))
      }
      rec.stop()
     })
    }
    return connect.call(this,to,...rest)
   }
   AudioContext.prototype.createBufferSource=function(){
    const node=create.call(this),start=node.start.bind(node)
    node.start=(...args)=>{
     const event={clip:node.loop?'bed':labels.get(node.buffer),time:Math.max(this.currentTime,args[0]||0),duration:node.buffer.duration}
     events.push(event)
     node.addEventListener('ended',()=>event.end=this.currentTime)
     return start(...args)
    }
    return node
   }
  },process.env.AUDIO_ONLY==='1'||process.argv.includes('--audio-only'))
  const input=await page.context().newCDPSession(page)
  const drag=(type,x,y)=>input.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y,id:1}]:[]})
  const until=async msg=>{
   await page.waitForFunction(m=>document.querySelector('#hint').textContent.includes(m),msg,{timeout:120000})
   console.log('Reached',msg)
  }
  const walk=async (dx,dy,goal)=>{
   await drag('touchStart',77,527)
   await drag('touchMove',77+dx,527+dy)
   if(typeof goal==='number')await page.waitForTimeout(goal)
   else await until(goal)
   await drag('touchEnd')
  }
  const tap=()=>page.touchscreen.tap(260,460)
  await page.goto('https://game.test/')
  await page.waitForSelector('main button:enabled',{timeout:60000})
  offline=true;await page.context().setOffline(true)
  await page.tap('main button')
  await walk(0,-58,'Take fuse');await tap()
  await page.waitForTimeout(5000)
  await walk(0,-58,'Enter lighthouse');await tap()
  await walk(0,-58,'Enter keeper');await tap()
  await walk(0,-58,'Take brass key');await tap()
  await page.waitForTimeout(5900)
  await walk(0,60,1630);await walk(60,0,'Climb');await tap()
  await until('Take lens cloth');await tap()
  await page.waitForTimeout(6000)
  for(const goal of ['Unlock','Fit fuse','Polish','Turn the key']){await until(goal);await tap()}
  await page.waitForSelector('body.finished',{state:'attached',timeout:60000})
  await page.waitForTimeout(700)
  const audio=await page.evaluate(()=>audit.finish())
  const events=await page.evaluate(()=>audit.events)
  if(process.argv.includes('--record'))process.env.RECORD='/tmp/keeper-complete'
  if(process.env.RECORD){
   fs.writeFileSync(process.env.RECORD+'.webm',Buffer.from(audio,'base64'))
   fs.writeFileSync(process.env.RECORD+'.json',JSON.stringify(events))
  }
  const counts={}
  for(const e of events)counts[e.clip]=(counts[e.clip]||0)+1
  const speech=events.filter(e=>e.clip?.startsWith('radio-'))
  console.log(counts,speech,errors)
  assert.deepEqual(errors,[])
  assert.deepEqual(speech.map(e=>e.clip),Array.from({length:6},(_,i)=>'radio-'+(i+1)))
  for(const e of speech)assert.ok(e.end>=e.time+e.duration-.08)
  assert.equal(counts.bed,3)
  for(const name of ['gull','horn','lamp','score','wipe'])assert.equal(counts[name],1)
  for(const name of ['wood','stone','iron','key','door'])assert.ok(counts[name]>0)
  assert.equal(counts.pickup,3)
  assert.ok(events.find(e=>e.clip==='horn').end<speech[5].time)
  assert.ok(audio.length>100000)
  await page.tap('#again');await page.tap('main button')
  await page.waitForFunction(()=>audit.events.filter(e=>e.clip==='radio-1').length===2)
  console.log('Offline audio tour and restart OK')
 }finally{await browser.close()}
})()
