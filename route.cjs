const {chromium}=require('playwright'),fs=require('fs'),esbuild=require('esbuild');
(async()=>{
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({viewport:{width:960,height:540},hasTouch:true,isMobile:true})
page.on('pageerror',e=>console.log(e));page.on('console',m=>console.log(m.text().slice(0,450)))
let js=fs.readFileSync('main.js','utf8').replace('render.render(area,cam)','if(!window.skip)render.render(area,cam)').replace('requestAnimationFrame(frame)','window.step=(n)=>{for(let i=0;i<n;i++){window.skip=i!==n-1;frame(last+75)}return [x,z,pitch,yaw,render.info.render]}')
let bundle=esbuild.buildSync({stdin:{contents:js,resolveDir:process.cwd()},bundle:true,write:false}).outputFiles[0].text
await page.route('**/app.js',r=>r.fulfill({body:bundle,contentType:'text/javascript'}))
await page.goto('http://localhost:3000')
await page.waitForSelector('button:enabled',{timeout:45000})
async function shot(n){await page.screenshot({path:''+n+'.jpg',quality:92}); console.log(n)}
async function step(n){console.log(await page.evaluate(n=>step(n),n))}
await shot('title')
await page.setViewportSize({width:390,height:844});await step(1);await shot('portrait')
await page.setViewportSize({width:844,height:390})
await page.context().setOffline(true)
await page.tap('main button')
const point=(type,pointerId,clientX,clientY)=>page.dispatchEvent('canvas',type,{pointerId,pointerType:'touch',clientX,clientY})
await point('pointerdown',1,120,300);await point('pointermove',1,120,240);await point('pointerdown',2,650,200);await point('pointermove',2,650,222)
await step(45);await shot('jetty')
await step(91);await shot('hill')
await point('pointerup',1,120,240);await point('pointerup',2,650,222)
await page.keyboard.down('w');await step(125);await page.waitForTimeout(550);await shot('door')
}finally{await browser.close()}
})()
