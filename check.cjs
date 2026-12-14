// Smoke test the shipped files directly, including on a tall phone.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
 try{
  for(const phone of [true,false]){
   const page=await browser.newPage({viewport:phone?{width:390,height:844}:{width:900,height:540},isMobile:phone,hasTouch:phone})
   const failures=[]
   page.on('pageerror',e=>failures.push(e.message))
   page.on('console',m=>{if(m.type()==='error')failures.push(m.text())})
   page.on('requestfailed',r=>failures.push(r.url()))
   await page.route('**/*',route=>{
    const u=new URL(route.request().url())
    assert.equal(u.hostname,'game.test')
    return route.fulfill({path:u.pathname.slice(1)||'index.html'})
   })
   await page.addInitScript(()=>{const next=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=callback=>next(t=>setTimeout(()=>callback(t),110))})
   await page.goto('https://game.test/')
   await page.waitForSelector('main button:enabled',{timeout:60000})
   await page.context().setOffline(true)
   if(phone)await page.tap('main button')
   else await page.click('main button')
   await page.waitForSelector('body.play',{state:'attached'})
   await page.waitForFunction(()=>document.querySelector('#hint').textContent.includes('walk'))
   const hint=await page.locator('#hint').textContent()
   assert.equal(hint.includes('W A S D'),!phone)
   assert.equal(await page.locator('#radio').textContent(),"Finally. Someone's there.")
   await page.waitForTimeout(1200)
   await page.screenshot({path:phone?'phone.jpg':'desktop.jpg'})
   assert.deepEqual(failures,[])
   console.log(phone?'Phone':'Desktop','loaded, started offline and showed controls')
   await page.close()
  }
 }finally{await browser.close()}
})()
