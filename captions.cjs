const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
 const {lines,subtitles}=await import('./story.js')
 subtitles.forEach((cards,i)=>assert.equal(cards.join(' '),lines[i]))
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium'})
 try{
  const page=await browser.newPage()
  await page.route('https://game.test/**',route=>{
   const path=new URL(route.request().url()).pathname.slice(1)||'index.html'
   return route.fulfill(path==='app.js'?{body:'',contentType:'text/javascript'}:{path})
  })
  await page.goto('https://game.test/')
  await page.evaluate(()=>document.fonts.ready)
  for(const [width,height] of [[320,568],[390,844],[432,768],[768,1024],[844,390],[1366,768]]){
   await page.setViewportSize({width,height})
   const result=await page.evaluate(cards=>{
    const card=document.querySelector('#radio'),hint=document.querySelector('#hint')
    card.classList.add('visible')
    const errors=[]
    for(let touch of [true,false]){
     document.body.className=touch?'touch play':'play'
     for(let txt of cards){
      card.textContent=txt
      let box=card.getBoundingClientRect()
      if(box.height>2*parseFloat(getComputedStyle(card).lineHeight)+1)errors.push(txt)
      for(const active of [true,false]){
       hint.classList.toggle('active',active)
       hint.textContent=active?'Tap  ·  Return to keeper’s room':'Follow the path to the lighthouse'
       const h=hint.getBoundingClientRect()
       if(h.bottom>box.top&&h.top<box.bottom)errors.push('Overlap '+txt)
      }
     }
    }
    return errors
   },subtitles.flat())
   assert.deepEqual(result,[],width+'x'+height+' '+result.join(' | '))
   console.log(width,height,'ok')
  }
 }finally{await browser.close()}
})()
