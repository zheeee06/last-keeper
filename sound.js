import {loopBuffer} from './loops.js'

const beds={ocean:[20,.9],wind:[18,1.25],score:[42.12,2]}
const clips=['wood','stone','iron','door','pickup','static','key','wipe','lamp','horn']
const steps={wood:[.22,.79,1.34,1.86],stone:[.36,1.17,1.96,2.75],iron:[.07,1.05,1.79,2.7]}
const levels={wood:3.1,stone:1.24,iron:1.85,door:2,pickup:.28,static:102,key:.36,wipe:.96,lamp:.26,horn:.16}
const samples={},loops={}
let context,master,ambient,score,step=0,distance=0,room='',active=false
const sources=new Set()

// Preload all files while the title screen is visible. Only the first
// gesture starts playback, including on iOS. No network calls during play.
export async function preload(){
 if(!window.OfflineAudioContext||!window.AudioContext)return
 const decode=new OfflineAudioContext(1,1,32000)
 await Promise.all([...Object.keys(beds),...clips].map(async name=>{
  try{
   const response=await fetch('audio/'+name+'.mp3')
   if(!response.ok)throw Error(response.status)
   const data=await decode.decodeAudioData(await response.arrayBuffer())
   if(beds[name])loops[name]=loopBuffer(decode,data,...beds[name])
   if(name==='score'||!beds[name])samples[name]=data
  }catch(e){console.warn('Could not load '+name,e)}
 }))
}
function source(buffer,to){
 const node=context.createBufferSource()
 node.buffer=buffer;node.connect(to);sources.add(node)
 node.onended=()=>{sources.delete(node);node.disconnect()}
 return node
}
function bus(to,value=1){
 const gain=context.createGain()
 gain.gain.value=value;gain.connect(to)
 return gain
}
function ramp(g,target,seconds){
 const now=context.currentTime
 g.gain.cancelScheduledValues(now)
 g.gain.setValueAtTime(g.gain.value,now)
 g.gain.linearRampToValueAtTime(target,now+seconds)
}
function bed(name,out){
 const vol=bus(out,0)
 if(loops[name]){
  const track=source(loops[name],vol)
  track.loop=true;track.start()
 }
 return vol
}
function play(name,delay=0,offset=0,duration=Infinity,level=levels[name],speed=1){
 const data=samples[name]
 if(!active||!data)return
 const out=bus(master,0),node=source(data,out)
 const t=context.currentTime+delay,len=Math.min(data.duration-offset,duration)
 if(len<=0)return
 const end=t+len/speed
 node.playbackRate.value=speed
 out.gain.setValueAtTime(0,t)
 out.gain.linearRampToValueAtTime(level,t+Math.min(.012,len*.1))
 out.gain.setValueAtTime(level,end-Math.min(.07,len*.2))
 out.gain.linearRampToValueAtTime(0,end)
 node.start(t,offset,len)
 return out
}
function place(where){
 if(!active||where===room)return
 room=where
 const [sea,air]=({outside:[.17,.57],stairs:[.044,.18],study:[.023,.12],lamp:[.065,.4]})[room]
 ramp(ambient.ocean,sea,1.25)
 ramp(ambient.wind,air,1.6)
}
function start(){
 if(!window.AudioContext)return
 context??=new AudioContext()
 context.resume().catch(()=>{})
 const limiter=context.createDynamicsCompressor()
 limiter.threshold.value=-6;limiter.knee.value=5;limiter.ratio.value=10
 limiter.connect(context.destination)
 master=bus(limiter,.88)
 ambient={ocean:bed('ocean',master),wind:bed('wind',master)}
 score=bed('score',master)
 ramp(score,.16,3)
 active=true;step=0;distance=.3;room=''
 place('outside')
}
function stop(){
 if(!active)return
 active=false
 ramp(master,0,.12)
 for(const node of sources)node.stop(context.currentTime+.15)
}
function move(surface,travel){
 if(!active||travel<.0001)return
 distance+=travel
 const stride=surface==='iron'?.415:.64
 if(distance<stride)return
 distance%=stride
 const offset=steps[surface][step++%4]
 play(surface,0,offset,surface==='iron'?.39:.45,levels[surface],.96+.08*Math.random())
}
function radio(index){
 if(!active)return
 play('static',0,.13,.29,index===0?185:90)
}
function restore(phase){
 if(!active)return
 if(phase===1)play('key',.66)
 if(phase===2)play('key',1.4,.09,.41,.25,.83)
 if(phase===3)play('wipe')
 if(phase!==4)return
 play('key',.12)
 play('lamp',1.5)
 ramp(score,0,2.5)
 if(samples.score){
  const ending=bus(master,0),track=source(samples.score,ending)
  const now=context.currentTime
  track.start(now,42)
  for(const [t,v] of [[0,0],[2.5,.34],[7,.38],[9.5,.105],[15,.105],[17.8,0]])
   ending.gain.linearRampToValueAtTime(v,now+t)
 }
 play('horn',5.1)
 for(const g of Object.values(ambient)){
  const now=context.currentTime
  g.gain.setValueAtTime(g.gain.value,now+3)
  g.gain.linearRampToValueAtTime(g===ambient.ocean?.13:.44,now+5)
  g.gain.setValueAtTime(g===ambient.ocean?.13:.44,now+16.8)
  g.gain.linearRampToValueAtTime(0,now+19)
 }
}
globalThis.document?.addEventListener('visibilitychange',()=>{
 if(active)(document.hidden?context.suspend():context.resume()).catch(()=>{})
})
export const sound={start,stop,play,place,move,radio,restore}
