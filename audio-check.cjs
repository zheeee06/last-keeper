const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs')
;(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:360,height:640},hasTouch:true,isMobile:true})
  const failures=[],files=[]
  page.on('pageerror',e=>failures.push(e.message))
  page.on('console',m=>{if(m.text().includes('Could not load'))failures.push(m.text())})
  await page.route('https://game.test/**',route=>{
   let file=new URL(route.request().url()).pathname.slice(1)||'index.html'
   if(file.endsWith('.mp3'))files.push(file)
   return route.fulfill({path:file})
  })
  await page.addInitScript(()=>{
   // The loop test only needs the title frame. The audio clock runs independently.
   window.requestAnimationFrame=()=>0
   window.loopTest=[]
   const create=AudioContext.prototype.createBufferSource
   AudioContext.prototype.createBufferSource=function(){
    const s=create.call(this),start=s.start.bind(s)
    s.start=(...args)=>{
     if(s.loop)loopTest.push(s.buffer)
     return start(...args)
    }
    return s
   }
  })
  await page.goto('https://game.test/')
  await page.waitForSelector('main button:enabled',{timeout:60000})
  assert.equal(files.length,fs.readdirSync('audio').filter(f=>f.endsWith('.mp3')).length)
  assert.equal(await page.evaluate(()=>loopTest.length),0)
  await page.context().setOffline(true)
  await page.tap('main button',{timeout:90000})
  const results=await page.evaluate(async()=>{
   const result=[]
   for(const buf of loopTest){
    const ctx=new OfflineAudioContext(buf.numberOfChannels,buf.length*3+512,buf.sampleRate)
    const n=ctx.createBufferSource();n.buffer=buf;n.loop=true;n.connect(ctx.destination);n.start()
    const stream=await ctx.startRendering()
    let worst=0,error=0
    for(let i=0;i<buf.numberOfChannels;i++){
     const s=stream.getChannelData(i)
     for(let k=1;k<=3;k++){
      const a=k*buf.length
      let power=0
      for(let j=a-256;j<a+256;j++){
       power+=(s[j]-s[j-1])**2
       error=Math.max(error,Math.abs(s[j]-buf.getChannelData(i)[j%buf.length]))
      }
      worst=Math.max(worst,Math.abs(s[a]-s[a-1])/Math.sqrt(power/512))
     }
    }
    result.push({period:buf.duration,repeatError:error,worstJumpInLocalRMS:worst})
   }
   return result
  })
  console.log(files.length,'offline recordings',results)
  assert.equal(results.length,3)
  for(const r of results){
   assert.ok(Number.isFinite(r.worstJumpInLocalRMS)&&r.worstJumpInLocalRMS<4)
   assert.ok(r.repeatError<.00001)
  }
  assert.deepEqual(failures,[])
 }finally{await browser.close()}
})()
