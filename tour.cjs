const {chromium}=require('playwright'),fs=require('fs'),esbuild=require('esbuild'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:432,height:768},hasTouch:true,isMobile:true})
 let errors=[]
 page.on('pageerror',e=>{console.log(e);errors.push(e)})
 page.on('console',m=>{if(m.type()==='error'){console.log(m.text());errors.push(m.text())}})
 const source=fs.readFileSync('main.js','utf8').replace('render.render(area,cam)','if(!window.skip)render.render(area,cam)').replace('requestAnimationFrame(frame)','window.advance=n=>{for(let i=0;i<n;i++){window.skip=i<n-1;frame(last+50)}return [x,z,stepIndex,hint.textContent]}')
 const js=esbuild.buildSync({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,write:false}).outputFiles[0].text
 await page.route('https://game.test/**',route=>{
  const f=new URL(route.request().url()).pathname.slice(1)||'index.html'
  return route.fulfill(f==='app.js'?{body:js,contentType:'text/javascript'}:{path:f})
 })
 await page.goto('https://game.test/')
 await page.waitForSelector('button:enabled',{timeout:30000})
 await page.context().setOffline(true)
 const shot=async n=>{await page.waitForTimeout(550);await page.screenshot({path:n+'.jpg',quality:90})}
 async function move(n,key,match){
  if(key)await page.keyboard.down(key)
  let data=await page.evaluate(n=>advance(n),n)
  if(key)await page.keyboard.up(key)
  console.log(data)
  if(match)assert.ok(data[3].includes(match))
 }
 const tap=()=>page.touchscreen.tap(315,485)
 await shot('title');await page.tap('button')
 await move(56,'w');await shot('pier');await move(324,'w','Enter lighthouse')
 await tap();await move(138,'w');await shot('stairs')
 await move(200,'w','Enter keeper')
 await tap();await move(3,null,'Keeper');await shot('study')
 await move(19,'w');await shot('desk')
 await move(19,'s');await move(19,'d','Climb')
 await tap();await move(2,null,'Lamp room');await shot('lens')
 await move(35,'d');await shot('gallery')
 await move(35,'a');await move(35,'s','Return')
 await page.keyboard.press('e');await move(1,null,'Climb')
 assert.equal(errors.length,0)
 }finally{await browser.close()}
})()
