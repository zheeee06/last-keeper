import {sound} from './sound.js'
export const lines=[
  "Finally. Someone's there. A boat's coming in blind and my light's gone dark. I can't reach it. You can.",
  "That's my fuse. Dropped it running down the path. Don't laugh.",
  "Brass key, top drawer. Mind the mug. It's been cold since Tuesday.",
  "Salt gets on that glass every night. Forty years, I never once skipped it.",
  "Fuse in. Turn the key. Then wait. She always takes a second.",
  "There she is. She sees you. Stay a minute. It's quieter up there than you'd think."
]

// Start each new card at a spoken pause, without altering the script.
const breaks=[
 ["A boat's", "and my", "I can't"],
 ["Dropped", "Don't"],
 ["It's been"],
 ["Forty"],
 ["Then wait."],
 ["Stay a minute.", "It's quieter"]
]
export const subtitles=lines.map((line,i)=>{
 const offsets=[0,...breaks[i].map(word=>line.indexOf(word)),line.length]
 return offsets.slice(1).map((end,n)=>line.slice(offsets[n],end).trim())
})
// Measured from the start click of each approved radio take, in seconds.
const durations=[[2.82,1.48,1.45,1.98],[1.62,2.06,1.3],[3.54,2.22],[2.73,3.12],[2.38,3.14],[2.98,1.22,2.4]]
export function story({T,scene,study,lantern,glow,ground,center,base,glass,lamp,flame,core,crystal,lever,matte,put,cyl,box,flush,wood,iron,black,sea}){
 const {PI,sin,cos}=Math
 const gold=matte(0xc18a42),linen=matte(0xe3d1ac),ceramic=matte(0xe8e1c9)
 gold.roughness=.34;gold.emissive.setHex(0x402207)
 const inventory=[],items=[]
 const card=document.querySelector('#radio'),bag=document.querySelector('#bag')
 const names=['Fuse','Key','Lens cloth']
 const smooth=t=>t<0?0:t>1?1:t*t*(3-2*t)
 let speaking=0,locked=0,inspect=null,litAt=null,phase=0,stepAt=0
 const pending=[]
 let cue=-1,page=0
 function say(index,now){
  if(cue>=0){pending.push(index);return}
  sound.radio(index)
  cue=index;page=0
  speaking=now+durations[index][0]
  card.textContent=subtitles[index][0]
  card.classList.add('visible')
 }
 function advanceCaption(t){
  while(cue>=0&&t>=speaking){
   if(++page===subtitles[cue].length){
    cue=-1
    if(pending.length)say(pending.shift(),t)
    else card.classList.remove('visible')
   }else{
    card.textContent=subtitles[cue][page]
    speaking+=durations[cue][page]
   }
  }
 }
 function halo(room,x,y,z,s){
  const g=glow.clone()
  g.material=g.material.clone()
  g.position.set(x,y,z);g.scale.setScalar(s);room.add(g)
  return g
 }
 function item(room,x,y,z,scale,tilt){
  const group=new T.Group()
  flush(group)
  const light=halo(group,0,0,0,scale)
  light.material.opacity=.68
  const mark=new T.Mesh(new T.OctahedronGeometry(.036),new T.MeshBasicMaterial({color:0xffe3a2}))
  mark.scale.y=1.55;mark.position.y=.26;group.add(mark)
  const spark=halo(group,0,.26,0,.36)
  group.position.set(x,y,z);room.add(group)
  items.push({room,group,home:group.position.clone(),mark,light,spark,tilt,scale})
 }
 // Salt-stained timber service box at the inside edge of the path.
 const fz=-7.6,fx=center(fz)-.48,fy=ground(fx,fz)
 box(wood,fx,fy+.34,fz,.49,.76,.55,.75)
 for(let x of [-.183,.183])box(iron,fx+x,fy+.34,fz,.052,.781,.564)
 box(black,fx,fy+.74,fz,.47,.035,.54)
 flush(scene)
 cyl(ceramic,0,0,0,.048,.189)
 for(let side of [-1,1]){
  cyl(gold,0,side*.105,0,.056,.055)
  box(gold,0,side*.156,0,.043,.054,.014)
 }
 for(let h of [-.052,0,.052])cyl(iron,0,h,0,.049,.009)
 item(scene,fx,fy+.864,fz,1.2,-1.19)
 // Brass ward key with a turned shaft and open bow.
 function loop(x,y,r,t){put(new T.TorusGeometry(r,t,8,32),gold,x,y,0)}
 loop(0,.078,.046,.011);loop(0,.13,.013,.005)
 cyl(gold,0,-.043,0,.011,.177)
 for(let y of [.02,.001,-.124])cyl(gold,0,y,0,.016,.013)
 for(let y of [-.101,-.074])box(gold,.022,y,0,.047,.02,.017)
 item(study,.045,.698,-1.204,.73,-.96)
 // Folded linen on a small service ledge to the right of the lamp.
 box(wood,.53,.875,.724,.48,.075,.41)
 for(let x of [.38,.65])box(iron,x,.72,.624,.036,.276,.08)
 flush(lantern)
 for(let i=0;i<3;i++){
  const g=new T.BoxGeometry(.285,.031,.194,14,2,9)
  const p=g.attributes.position
  for(let k=0;k<p.count;k++){
   const x=p.getX(k),z=p.getZ(k)
   p.setY(k,p.getY(k)+.008*cos(42*x+z*4)+.003*sin(80*z+x))
  }
  g.computeVertexNormals()
  put(g,linen,0,(i-1)*.037,0,.82+.09*i,0,i*.06)
 }
 box(iron,-.085,.061,0,.011,.004,.194)
 item(lantern,.515,.997,.76,.8,-.12)

 // A pair of fog cones anchored at the exterior lantern gallery.
 const beamGroup=new T.Group()
 beamGroup.position.set(6,base+16.46,-24);scene.add(beamGroup)
 const coneGeo=new T.CylinderGeometry(6.5,.53,96,40,1,true).translate(0,48,0).rotateX(PI/2)
 const beam=new T.ShaderMaterial({
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  uniforms:{mist:{value:sea},clock:{value:0}},
  vertexShader:`varying vec3 pos,n;varying float distanceAlong;
   void main(){pos=(modelViewMatrix*vec4(position,1.)).xyz;n=normalMatrix*normal;distanceAlong=position.z/96.;gl_Position=projectionMatrix*vec4(pos,1.);}`,
  fragmentShader:`uniform sampler2D mist;uniform float clock;varying vec3 pos,n;varying float distanceAlong;
   void main(){
    float body=pow(abs(dot(normalize(n),normalize(pos))),1.3);
    float vapor=texture2D(mist,vec2(distanceAlong*1.6-clock*.026,pos.y*.07)).b;
    float alpha=(.09+.8*body)*(.77+.45*vapor)*(1.-smoothstep(.04,1.,distanceAlong));
    gl_FragColor=vec4(1.,.845,.54,alpha);
   }`
 })
 for(let a of [0,PI]){
  const cone=new T.Mesh(coneGeo,beam);cone.rotation.y=a;beamGroup.add(cone)
 }
 const outside=halo(beamGroup,0,0,0,14)
 outside.material.depthTest=false
 const inside=halo(lantern,0,1.83,.26,3.1)
 inside.material.depthTest=false
 const light=new T.PointLight(0xffb75c,0,5,1.7)
 light.position.set(0,1.83,.3);lantern.add(light)
 const panelGlow=halo(lantern,0,.55,.75,.63)
 const innerStart=core.color.clone()
 // The same objects the player saw on the way up are used at the lamp.
 const tools=items.map(({group})=>{
  const model=new T.Group()
  for(let m of group.children)if(m.isMesh && !m.material.isMeshBasicMaterial)model.add(m.clone())
  lantern.add(model);return model
 })
 const [spare,key,rag]=tools
 // Hinged faceplate next to the control wheel, with a ceramic fuse holder.
 box(black,-.247,.547,.594,.252,.362,.095)
 for(let h of [.435,.66])box(gold,-.247,h,.662,.146,.044,.101)
 flush(lantern)
 const cover=new T.Group()
 box(gold,.127,0,0,.254,.363,.031)
 box(iron,.127,0,.018,.202,.296,.014)
 put(new T.CylinderGeometry(.045,.045,.019,20),gold,.14,0,.032,1,PI/2)
 box(black,.14,0,.044,.008,.041,.005)
 for(let h of [-.145,.145])cyl(gold,0,h,0,.024,.056)
 flush(cover);cover.position.set(-.378,.547,.743);lantern.add(cover)
 function reset(){
  phase=locked=speaking=stepAt=0;litAt=inspect=null
  inventory.length=pending.length=0;bag.textContent='';cue=-1
  card.classList.remove('visible')
  for(let obj of items){
   obj.group.visible=true;obj.group.scale.setScalar(1)
   obj.group.position.copy(obj.home);obj.mark.visible=obj.spark.visible=true
  }
  for(const model of tools)model.visible=false
  cover.rotation.y=0;glow.visible=true;flame.color.setHex(0xffedb1)
  beamGroup.visible=inside.visible=panelGlow.visible=false
  core.color.copy(innerStart);core.emissive.set(0);light.intensity=0;glass.emissive.set(0)
  crystal.uniforms.salt.value=.25;lever.rotation.z=-.52
 }
 reset()
 function collect(index,now){
  if(index!==inventory.length||now<locked)return
  sound.play('pickup')
  inventory.push(names[index]);say(index+1,now)
  bag.textContent=inventory.join('   ·   ')
  const obj=items[index];obj.mark.visible=obj.spark.visible=false
  inspect={obj,at:now,index};locked=now+3.15
 }
 function restore(now){
  if(phase>=4||now<locked||inventory.length!==3)return
  phase++;stepAt=now
  sound.restore(phase)
  locked=now+[0,2.1,2.65,5.48,0][phase]
  if(phase===3)say(4,now)
  if(phase===4){litAt=now;bag.textContent=''}
 }
 function update(t,camera){
  advanceCaption(t)
  const obj=items[inventory.length]
  if(obj){
   obj.group.position.y=obj.home.y+.014*sin(2*t)
   obj.group.rotation.set(0,0,obj.tilt+.064*sin(t))
   obj.group.rotation.x=obj.room===study?-1.35:0
   obj.mark.position.y=.27+.032*sin(2*t)
   obj.mark.rotation.y=t*1.4;obj.spark.position.y=obj.mark.position.y
   obj.light.material.opacity=.53+.19*cos(t*3)
  }
  if(inspect){
   const {obj,at,index}=inspect,age=t-at
   const k=smooth(age/.83),fade=1-smooth((age-2.42)/.7)
   const target=new T.Vector3(0,.015,-.64).applyQuaternion(camera.quaternion).add(camera.position)
   obj.group.position.lerpVectors(obj.home,target,k)
   obj.group.scale.setScalar(fade)
   obj.group.rotation.copy(camera.rotation)
   obj.group.rotateY(.49*sin(age*2));obj.group.rotateZ(index===2?-.09:-.53)
   if(index===2)obj.group.rotateX(.72)
   obj.light.material.opacity=.21
   if(age>=3.15){obj.group.visible=false;inspect=null}
  }
  const age=t-stepAt
  panelGlow.visible=inventory.length===3&&!inspect&&phase<4
  panelGlow.material.opacity=phase===0?.4+.21*sin(3.1*t):0
  if(phase===1){
   key.visible=age<1.42
   key.position.set(-.238,.547,1.31-.41*smooth(age/.72))
   key.rotation.set(PI/2,1.5*smooth((age-.72)/.51),0)
   key.scale.setScalar(1-smooth((age-1.22)/.2))
   cover.rotation.y=-1.82*smooth((age-1.37)/.69)
  }
  if(phase===2){
   spare.visible=true
   spare.position.set(-.247,.547,.72+.52*(1-smooth(age/1.62)))
   spare.scale.setScalar(.82)
   cover.rotation.y=-1.82*(1-smooth((age-1.86)/.7))
  }
  if(phase===3){
   rag.visible=age<2.88
   const a=smooth(age/2.85)
   rag.position.set(-.37*cos(a*PI*3),1.23+1.11*a,.75)
   rag.rotation.set(1.38,.16*cos(a*PI*3),0)
   rag.scale.setScalar(smooth(age/.25)*(1-smooth((age-2.52)/.33)))
  }
  if(phase>=4){
   const turn=1.3*smooth((t-litAt)/.72)
   lever.rotation.z=-.52+turn
   key.visible=true;key.scale.setScalar(.9)
   key.position.set(0,.54,.81)
   key.rotation.set(PI/2,turn,0)
  }
  if(phase===3)crystal.uniforms.salt.value=.25*(1-smooth(age/2.4))
  if(litAt===null)return
  const progress=t-litAt,power=smooth((progress-1.55)/1.6)
  beamGroup.visible=inside.visible=true
  beamGroup.rotation.y=progress*.51-.8;beam.uniforms.clock.value=progress
  core.emissive.setRGB(1,.8,.43).multiplyScalar(power*4)
  inside.material.opacity=power*.97;light.intensity=power*9
  glass.emissive.setRGB(1,.68,.32).multiplyScalar(power*2)
  outside.material.opacity=.9+.7*Math.pow(Math.abs(cos(beamGroup.rotation.y+.17)),26)
  lamp.intensity=0;glow.visible=false;flame.color.setHex(0x282625)
  if(progress>9.7&&phase===4){say(5,t);phase=5}
 }
 return {reset,say,collect,restore,update,items,get count(){return inventory.length},
  get transmissionsComplete(){return phase===5&&cue<0},
  get phase(){return phase},get stepAt(){return stepAt},get litAt(){return litAt},busy:t=>t<locked}
}
