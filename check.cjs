const {chromium}=require('playwright'),fs=require('fs'),esbuild=require('esbuild');
(async()=>{
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({viewport:{width:960,height:540},hasTouch:true,isMobile:true})
page.on('pageerror',e=>console.log(e));page.on('console',m=>console.log(m.text().slice(0,450)))
await page.goto('http://localhost:3000')
await page.waitForSelector('button:enabled',{timeout:45000})
async function shot(n){await page.screenshot({path:''+n+'.jpg',quality:92}); console.log(n)}
async function step(n){console.log(await page.evaluate(n=>step(n),n))}
await page.evaluate(()=>new Promise(resolve=>{let i=0;function f(){if(++i===2)resolve();else requestAnimationFrame(f)}f()}))
await shot('title')
await page.setViewportSize({width:390,height:844})
await page.waitForTimeout(1400)
await shot('portrait');await page.setViewportSize({width:960,height:540});await page.waitForTimeout(2200);await shot('title2')
}finally{await browser.close()}
})()