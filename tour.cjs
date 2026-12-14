const {chromium}=require('playwright'),fs=require('fs'),esbuild=require('esbuild'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:432,height:768},hasTouch:true,isMobile:true})
 let errors=[]
 page.on('pageerror',e=>{console.log(e);errors.push(e)})
 page.on('console',m=>{if(m.type()==='error'){console.log(m.text());errors.push(m.text())}})
 const source=fs.readFileSync('main.js','utf8').replaceAll('sound.clock','null').replace('render.render(area,cam)','if(!window.skip)render.render(area,cam)').replace('requestAnimationFrame(frame)','window.advance=n=>{for(let i=0;i<n;i++){window.skip=i<n-1;frame(last+50)}return [x,z,stepIndex,hint.textContent]}')
 const js=esbuild.buildSync({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,write:false}).outputFiles[0].text
 await page.route('https://game.test/**',route=>{
  const f=new URL(route.request().url()).pathname.slice(1)||'index.html'
  return route.fulfill(f==='app.js'?{body:js,contentType:'text/javascript'}:{path:f})
 })
 await page.goto('https://game.test/')
 await page.waitForSelector('main button:enabled',{timeout:30000})
 await page.context().setOffline(true)
 const shot=async n=>{await page.waitForTimeout(920);await page.screenshot({path:n+'.jpg',quality:90})}
 async function move(n,key,match){
  if(key)await page.keyboard.down(key)
  let data=await page.evaluate(n=>advance(n),n)
  if(key)await page.keyboard.up(key)
  console.log(data)
  if(match)assert.ok(data[3].includes(match))
 }
 const tap=()=>page.touchscreen.tap(315,485)
 await shot('title');await page.tap('main button')
 await move(63,'w');await shot('pier')
 await move(277,'w','Take fuse');await shot('fuse')
 await tap();await move(27);await shot('picked')
 await move(50);await move(212,'w','Enter lighthouse')
 await tap();await move(205,'w');await shot('stairs')
 await move(260,'w','Enter keeper')
 await tap();await move(3,null,'key');await shot('study')
 await move(23,'w','brass key');await shot('desk')
 await tap();await move(25);await shot('pickedkey')
 await move(115);await move(23,'s');await move(25,'d','Climb')
 await tap();await move(5,null,'lens cloth');await shot('lens')
 await tap();await move(25);await shot('pickedcloth')
 await move(122,null,'Unlock')
 await tap();await move(22);await shot('unlock');await move(28,null,'Fit fuse')
 await tap();await move(31);await shot('fit');await move(27,null,'Polish')
 await tap();await move(34);await shot('wipe');await move(76,null,'Turn the key')
 await tap();await move(73);await shot('ignition')
 await move(58);await shot('beam')
 await move(119);await shot('answer')
 await move(170);await page.waitForFunction(()=>getComputedStyle(document.querySelector('#ending')).opacity==='1');await shot('end')
 assert.ok(await page.locator('body.finished').count())
 await page.tap('#again');await move(3);await page.tap('main button')
 await move(350,'w','Take fuse')
 assert.equal(errors.length,0)
 }finally{await browser.close()}
})()
