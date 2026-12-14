import {sound,preload} from './sound.js'
const audioReady=preload()
import {story} from './story.js'
import {interior} from './interior.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const $=s=>document.querySelector(s)
let touch=navigator.maxTouchPoints>0||matchMedia('(any-pointer: coarse)').matches
addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch'&&!touch){
  touch=true;document.body.classList.add('touch')
 }
})
document.body.classList.toggle('touch',touch)
const render=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'})
document.body.prepend(render.domElement)
const scene=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.045,350)
let seed=424
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),{sin,cos,PI,abs,min,max,sqrt,hypot}=Math,V=(...p)=>new T.Vector3(...p),clamp=(x,a=0,b=1)=>max(a,min(x,b)),ease=x=>clamp(x)**2*(3-2*clamp(x))
const loader=new T.TextureLoader(),time={value:0}
function tex(f,s=1,t=s,color=false){
 let a=loader.load(f+'.webp');a.wrapS=a.wrapT=T.RepeatWrapping;a.repeat.set(s,t);a.anisotropy=color?2:1
 if(color)a.colorSpace=T.SRGBColorSpace
 return a
}
const cloud=tex('cloud'),sea=tex('sea')
cloud.wrapT=T.ClampToEdgeWrapping
const skyCode=`
uniform sampler2D clouds;
uniform float clock;
vec3 sky(vec3 d){
 float h=max(.0,d.y);
 float u=atan(d.x,-d.z)*.159155+.603;
 float c=texture2D(clouds,vec2(u+clock*.00028,asin(min(h,1.))*.63662)).r;
 float sun=pow(max(dot(d,normalize(vec3(-.36,.12,-1.))),0.),6.);
 vec3 haze=vec3(.46,.59,.67)+sun*vec3(.33,.114,.025);
 vec3 blue=mix(vec3(.28,.41,.55),vec3(.045,.13,.24),smoothstep(.0,.95,h));
 vec3 light=blue+(c-.42)*vec3(.56,.54,.5)+sun*(c*.65)*vec3(1.,.58,.28);
 return mix(haze,light,smoothstep(-.05,.25,h));
}`
const uniform={clock:time,clouds:{value:cloud},noiseMap:{value:sea}}
function shader(geo,vertexShader,fragmentShader,extra={}){
 let m=new T.Mesh(geo,new T.ShaderMaterial({uniforms:uniform,vertexShader,fragmentShader,...extra}));scene.add(m);return m
}
const dome=shader(new T.SphereGeometry(260,40,24),`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,skyCode+`varying vec3 d;void main(){gl_FragColor=vec4(sky(normalize(d)),1.);}`,{side:T.BackSide,depthWrite:false})
dome.renderOrder=-2
const shore=document.createElement('canvas');shore.width=shore.height=512
const ctx=shore.getContext('2d')
ctx.scale(5,5);ctx.translate(51,51);ctx.fillStyle='white'
function foam(x,z,a,b){
 ctx.save();ctx.translate(x,z);ctx.scale(a,b)
 const grad=ctx.createRadialGradient(0,0,.15,0,0,1);grad.addColorStop(0,'white');grad.addColorStop(1,'transparent')
 ctx.fillStyle=grad;ctx.fillRect(-1,-1,2,2);ctx.restore()
}
uniform.shore={value:new T.CanvasTexture(shore)}
const grid=new T.PlaneGeometry(1,1,122,126).rotateX(-PI/2)
for(let i=0;i<grid.attributes.position.count;i++){
 const p=grid.attributes.position,x=p.getX(i),z=p.getZ(i)
 p.setXYZ(i,x*(68+1350*x**4*4),0,z*(84+1350*z**4*4)-7)
}
const ocean=shader(grid,`
uniform float clock;
varying vec3 p;
varying vec2 slope;
void swell(vec2 dir,float k,float a,float s){
 float w=dot(p.xz,dir)*k+clock*s;
 p.y+=sin(w)*a;slope+=cos(w)*a*k*dir;
}
void main(){
 p=(modelMatrix*vec4(position,1.)).xyz;slope=vec2(0.);
 swell(vec2(.44,.9),.74,.24,1.38);
 swell(vec2(-.52,.86),1.17,.13,1.75);
 swell(vec2(.8,-.6),2.6,.055,2.53);
 swell(vec2(.06,1.),4.4,.035,3.);
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`,skyCode+`
varying vec3 p;
varying vec2 slope;
uniform sampler2D noiseMap,shore;
void main(){
 float wave=p.y< -10.?p.y+20.:p.y;
 float t=clock;
 vec3 v=normalize(p-cameraPosition);
 float dist=distance(cameraPosition,p);
 vec2 uv=p.xz;
 vec3 a=texture2D(noiseMap,uv*.063+vec2(.015,-.055)*t).rgb;
 vec3 b=texture2D(noiseMap,uv.yx*.145+vec2(-.047,.025)*t).rgb;
 vec3 c=texture2D(noiseMap,uv*.38+vec2(.04,-.08)*t).rgb;
 vec2 s=slope+(a.rg+b.gr*.64+c.rg*.34-.99)*.62;
 vec3 n=normalize(vec3(-s.x,1.,-s.y));
 vec3 r=reflect(v,n);
 float f=pow(1.-max(dot(-v,n),0.),4.);
 vec3 water=vec3(.024,.097,.128)+vec3(.03,.087,.095)*(wave+.45);
 vec3 col=mix(water,sky(vec3(r.x,abs(r.y),r.z)),.13+.64*f);
 float sh=texture2D(shore,(uv+s*.85)*vec2(.0097656,-.0097656)+vec2(.498,.502)).a;
 float lace=a.b*.52+b.b*.33+c.b*.15;
 float froth=smoothstep(.74,.91,lace+.37*sh*step(-10.,p.y)+wave*.34);
 col=mix(col,vec3(.76,.86,.89)*(.65+c.b*.4),froth);
 float glint=pow(max(0.,dot(r,normalize(vec3(-1.08,2.85,9.)-p))),48.);
 col+=step(-10.,p.y)*vec3(1.,.48,.12)*glint*max(0.,1.-length(uv-vec2(-1.,9.))*.15);
 gl_FragColor=vec4(mix(col,sky(normalize(vec3(v.x,0.,v.z))),1.-exp(-.013*dist-.0003*dist*dist)),1.);
}`,{side:T.DoubleSide})
ocean.renderOrder=-1
scene.fog=new T.FogExp2(0x8ea5b6,.014)
T.ShaderChunk.fog_fragment=`
#ifdef USE_FOG
 float haze=1.-exp(-.009*vFogDepth-.00028*vFogDepth*vFogDepth);
 gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,haze);
#endif`
scene.add(new T.HemisphereLight(0xc2dbff,0x39465a,1.38))
let sun=new T.DirectionalLight(0xffe4ca,2.18);sun.position.set(-24,18,-23);scene.add(sun)
let lamp=new T.PointLight(0xff963e,22,7,1.8);scene.add(lamp)
function pbr(f,s,t,rough,color=0xffffff){
 const m=new T.MeshStandardMaterial({map:tex(f+'diff',s,t,true),normalMap:tex(f+'nor_gl',s,t),roughnessMap:tex(f+'rough',s,t),roughness:rough,color,vertexColors:true})
 return m
}
const rock=pbr('rock',1.6,1.6,.44),wood=pbr('wood',1,1,.56),stone=pbr('stone',5,4,.96),trail=pbr('trail',1,1,.72),iron=pbr('iron',1,1,.75,0x95796d),door=pbr('wood',1,1,.8,0x64838a)
const matte=c=>new T.MeshStandardMaterial({color:c,vertexColors:true})
const black=matte(0x1c2329),glass=matte(0x334f64),rope=matte(0x93816a),trim=matte(0x827b70)
let batches=new Map()
function put(g,m,x,y,z,shade=1,rx=0,ry=0,rz=0){
 if(g.index)g=g.toNonIndexed()
 if(!g.attributes.color)g.setAttribute('color',new T.BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(shade),3))
 g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z)
 if(!batches.has(m))batches.set(m,[])
 batches.get(m).push(g)
}
function flush(target=scene){
 for(let [m,gs] of batches)target.add(new T.Mesh(mergeGeometries(gs),m))
 batches.clear()
}
const box=(m,x,y,z,w,h,d,...args)=>put(new T.BoxGeometry(w,h,d),m,x,y,z,...args)
const cyl=(m,x,y,z,r,h,b=r,n=16,...args)=>put(new T.CylinderGeometry(r,b,h,n),m,x,y,z,...args)
function line(m,points,r,segments=10){
 put(new T.TubeGeometry(new T.CatmullRomCurve3(points),segments,r,6,false),m,0,0,0)
}
const center=z=>6*ease(-z/19)-2*sin(PI*clamp(-z/16))**2
const height=z=>1.42+5.7*ease(-z/20)
function ground(x,z){
 let d=abs(x-center(z)),edge=max(0,d-1.06)
 return height(z)-max(0,z+.5)*1.4-max(0,-z-29)*1.5+min(edge,1)*(.46+.24*sin(z)+.21*cos(x*3)+.09*sin(z*5+x))-.15*edge**2+.033*sin(z*4+x*3)
}
let terrain=new T.PlaneGeometry(32,40,108,145).rotateX(-PI/2).translate(3,0,-17)
let p=terrain.attributes.position,colors=[]
for(let i=0;i<p.count;i++){
 let x=p.getX(i),z=p.getZ(i),d=abs(x-center(z))
 p.setY(i,ground(x,z));terrain.attributes.uv.setXY(i,x/3,z/3)
 let k=(.52+.48*ease((z+20.75)/1.55))*(1-.76*ease((d-.59)/.84))*(.86+.13*sin(4*z+x*6))
 colors.push(k,k,k)
}
terrain.setAttribute('color',new T.Float32BufferAttribute(colors,3));terrain.computeVertexNormals();put(terrain,trail,0,0,0)
function boulder(x,y,z,w,h,d,detail=1){
 const g=new T.IcosahedronGeometry(1,detail),p=g.attributes.position,a=rand()*15,c=[],k=.45+rand()*.78
 for(let i=0;i<p.count;i++){
  let u=p.getX(i),v=p.getY(i),s=p.getZ(i),r=1+.16*sin(4*u+2*v+a)*cos(s*5-a)+.095*cos(11*s+u*4)
  p.setXYZ(i,(u*r+.23*v)*w,(v*r-.13*u)*h,s*r*d)
  let t=k*(.14+.81*ease((v+.68)*.87))
  c.push(t,t,t)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals()
 put(g,rock,x,y,z,1,0,rand()*1.3)
 if(y<h+.6)foam(x,z,w+1.7,d+1.7)
}
for(let z=-34;z<0;z+=1.18){
 for(let side of [-1,1]){
  for(let j=0;j<5;j++){
   let r=.24+rand()*.53+j*.41,x=center(z)+side*(1.33+r+j*1.57+rand()*.6),zz=z+rand()
   boulder(x,max(-1.6,ground(x,zz)-.41*r),zz,r,r*(.49+rand()),r*1.24,j===2?2:1)
  }
 }
 foam(center(z),z,6,3)
}
for(let j=0;j<64;j++){
 let z=rand()*46-28,x=(rand()>.5?1:-1)*(5+rand()*31)+center(z),r=.35+rand()**2*3.3
 if(abs(x-center(z))>r+2.1)boulder(x,-r*.48,z,r,r*(.55+rand()*.94),r*1.35,1)
}
for(let j=0;j<65;j++){
 let a=rand()*6.28,r=52+rand()*34
 boulder(r*cos(a),-4,r*sin(a),6+rand()*12,5+rand()**2*6,10)
}
for(let j=0;j<530;j++){
 let z=-rand()*21,x=center(z)+(rand()>.5?1:-1)*(.66+rand()*.8),r=.025+rand()**3*.17
 boulder(x,ground(x,z),z,r,r*.6,r*.82,0)
}
flush()
// Split timber deck, nailed boards, mooring lines
for(let i=0;i<53;i++){
 let z=i*.32-.64
 let g=new T.BoxGeometry(2.42+rand()*.1,.144,.305),uv=g.attributes.uv,b=rand()
 for(let j=0;j<uv.count;j++)uv.setXY(j,b+uv.getY(j)*.13,uv.getX(j))
 put(g,wood,0,1.35+rand()*.012,z,.53+rand()*.5,0,(rand()-.5)*.009)
 for(let side of [-1,1])cyl(iron,side*.88,1.436,z,.023,.014,.023,6)
}
for(let side of [-1,1]){
 box(wood,side*.88,1.1,7.5,.23,.4,16.5)
 let prev
 for(let i=0;i<7;i++){
  let z=i*3,x=side*1.12,y=2.57+rand()*.16
  if(i===6)break
  cyl(wood,x,(y-1)/2,z,.136,y+1,.17,12)
  foam(x,z,1,1)
  for(let k=0;k<5;k++)put(new T.TorusGeometry(.147,.024,5,14),rope,x,y-.13-k*.043,z,.76,PI/2+.04*sin(k))
  const next=V(x,y-.21,z)
  if(prev)line(rope,[prev,V(x+side*.09,1.94,z-1.5),next],.034)
  prev=next
 }
}
let lx=-1.12,lz=9
lamp.position.set(lx+.12,2.99,lz)
const flame=new T.MeshBasicMaterial({color:0xffedb1})
cyl(black,lx,2.735,lz,.155,.14,.19)
cyl(flame,lx,2.94,lz,.105,.27,.094)
cyl(iron,lx,3.12,lz,.065,.13,.18)
put(new T.TorusGeometry(.126,.012,6,18),black,lx,3.24,lz)
for(let i=0;i<4;i++)cyl(black,lx+.116*sin(i*1.57),2.94,lz+.116*cos(i*1.57),.011,.34)
let halo=document.createElement('canvas');halo.width=halo.height=128
let hctx=halo.getContext('2d'),grad=hctx.createRadialGradient(64,64,0,64,64,64)
for(let [s,c] of [[0,'#fff9cd'],[.09,'#ffbf6ee0'],[.23,'#ff913560'],[.55,'#ff84221f'],[1,'#fd7b1400']])grad.addColorStop(s,c)
hctx.fillStyle=grad;hctx.fillRect(0,0,128,128)
const glow=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(halo),blending:T.AdditiveBlending,depthWrite:false}))
glow.position.set(lx,2.94,lz+.16);glow.scale.setScalar(2.85);scene.add(glow)
// Lighthouse
const base=height(-24)
function ring(m,y,r,h,b=r,n=56){cyl(m,6,base+y,-24,r,h,b,n)}
ring(stone,6.55,2.17,14.9,3.46)
ring(iron,.28,3.39,1.5,3.62)
ring(trim,1.07,3.5,.17,3.53)
ring(iron,12.95,2.34,2.08,2.51)
ring(black,14.24,3.12,.54,2.28)
ring(iron,14.56,3.24,.16)
ring(iron,15.03,1.94,.82)
ring(glass,16.46,1.84,2.12,1.84,16)
ring(black,17.56,2.18,.16)
ring(iron,18.27,.35,1.32,2.16)
ring(black,19.09,.23,.4)
ring(black,19.86,.02,1.26,.048)
for(let i=0;i<24;i++){
 let a=i*PI/12,x=sin(a),z=cos(a)
 cyl(black,6+x*3.08,base+15.19,-24+z*3.08,.041,1.16)
 if(i%2===0)cyl(black,6+x*1.84,base+16.42,-24+z*1.84,.062,2.14)
}
for(let [r,y] of [[3.08,15.74],[3.08,15.19],[1.84,16.4],[1.85,15.46]])put(new T.TorusGeometry(r,.042,6,48),black,6,base+y,-24,1,PI/2)
for(let i=0;i<11;i++){
 let a=i*2.34,y=3.2+i*.79,r=3.36-.087*y
 let pane=(m,w,h,d,offset,dy=0)=>box(m,6+sin(a)*(r+offset),base+y+dy,-24+cos(a)*(r+offset),w,h,d,1,0,a)
 pane(trim,.84,1.42,.21,0);pane(black,.61,1.21,.16,.062);pane(trim,.99,.15,.39,.08,-.73);pane(iron,.06,1.2,.1,.12);pane(iron,.61,.065,.1,.12)
}
box(black,6,base+1.42,-20.645,1.96,3.14,.44)
for(let s of [-1,1])box(trim,6+s*.99,base+1.46,-20.58,.23,3.01,.56)
box(trim,6,base+3.02,-20.56,2.44,.27,.68)
for(let i=0;i<9;i++)box(door,5.24+i*.19,base+1.37,-20.435,.188,2.75,.11,.63+rand()*.37)
for(let h of [.3,2.42])box(iron,5.6,base+h,-20.36,.92,.13,.065)
box(iron,6.62,base+1.25,-20.36,.16,.39,.07)
put(new T.SphereGeometry(.08),rope,6.62,base+1.31,-20.255)
for(let s of [-1,1]){
 let prev
 for(let i=0;i<8;i++){
  let z=-.8-i*2.59,x=center(z)+s*1.22,y=height(z)+.87+rand()*.26
  cyl(wood,x,y-.75,z,.077,1.5,.11,8,.85,0,0,s*.05)
  let point=V(x,y-.15,z)
  if(prev)line(rope,[prev,point.clone().lerp(prev,.5).add(V(0,-.34,0)),point],.023)
  prev=point
 }
}
flush()
// Wind-combed grass
let blades=[],tints=[]
for(let i=0;i<530;i++){
 let z=-rand()*21,x=center(z)+(rand()>.5?1:-1)*(1+rand()*2.62),l=.1+rand()*.46
 for(let j=0;j<19;j++){
  let u=x+rand()*.46-.23,v=z+rand()*.46-.23,y=ground(u,v)-.054,h=l*(.29+rand()),b=rand()*.37
  blades.push(u-.019,y,v,u+.019,y,v+.018,u+h*(rand()-.25),y+h,v+h*(rand()-.5))
  tints.push(.012,.019,.013,.012,.019,.013,b,b*.84,b*.46)
 }
}
let grass=new T.BufferGeometry()
grass.setAttribute('position',new T.Float32BufferAttribute(blades,3));grass.setAttribute('color',new T.Float32BufferAttribute(tints,3))
scene.add(new T.Mesh(grass,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})))
// Mist banks
// Bursts of wind-driven spray at the foot of exposed rocks.
let sprayVertices=[]
for(const [x,z] of [[-3.8,0],[4.3,1],[-6.7,-5],[7,-3],[-6,6],[9,5]]){
 for(let i=0;i<130;i++)sprayVertices.push(x+rand()*1.6,rand(),z+rand()*1.4)
}
const sprayGeo=new T.BufferGeometry()
sprayGeo.setAttribute('position',new T.Float32BufferAttribute(sprayVertices,3))
scene.add(new T.Points(sprayGeo,new T.ShaderMaterial({uniforms:uniform,transparent:true,depthWrite:false,
 vertexShader:`uniform float clock;varying float alpha;
 void main(){
 float t=fract((clock+floor(position.z*.5)*1.92+position.y*.39)/4.7);
 float age=min(1.,t*3.4);
 vec3 p=position;
 p.y=age*(1.-age)*4.*(.6+position.y*1.6);
 p.x+=age*(sin(position.x*14.)+1.2);
 alpha=.38*(1.-age);
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 gl_PointSize=clamp(82.*position.y/gl_Position.w,1.,22.);
 }`,
 fragmentShader:`varying float alpha;void main(){gl_FragColor=vec4(.81,.9,.98,alpha*(1.-smoothstep(.0,.5,length(gl_PointCoord-.5))));}`
})))
const mist=[]
for(let i=0;i<18;i++){
 let a=rand()*PI*2,d=19+rand()*34
 let m=shader(new T.PlaneGeometry(38,7),`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 `uniform sampler2D noiseMap;uniform float clock;varying vec2 v;void main(){
 float f=texture2D(noiseMap,v*vec2(.9,.55)-vec2(clock*.014,clock*.002)).b;
 gl_FragColor=vec4(.58,.7,.78,.52*smoothstep(.21,.78,f)*(1.-smoothstep(.0,.5,length(v-.5))));}`,{transparent:true,depthWrite:false,side:T.DoubleSide})
 m.position.set(d*sin(a),1+rand()*3,d*cos(a)-12);m.rotation.y=a;mist.push(m)
}
// Seeded film grain kept independent of display resolution.
const grain=document.createElement('canvas')
grain.width=grain.height=160
const gc=grain.getContext('2d'),pixels=gc.createImageData(160,160)
for(let i=0;i<pixels.data.length;i+=4){
 const c=rand()>.5?255:0
 pixels.data.set([c,c,c,rand()*9],i)
}
gc.putImageData(pixels,0,0)
$('#veil').style.backgroundImage='url('+grain.toDataURL()+'),'+getComputedStyle($('#veil')).backgroundImage
let playing=false,yaw=0,pitch=.121,x=0,z=14,walk=0,amount=0,elapsed=0
const keys=new Set(),stick=$('#stick'),hint=$('#hint')
let moveID,lookID,cx,cy,px,py,mx=0,my=0
function look(dx,dy){
 if(tale.litAt!==null||tale.busy(time.value))return
 yaw-=dx; pitch=clamp(pitch-dy,-1.37,1.45)
}
function reset(){stick.style.left=stick.style.top='';keys.clear();moveID=lookID=null;mx=my=0;stick.firstElementChild.style.transform=''}
addEventListener('blur',reset)
addEventListener('keydown',e=>keys.add(e.code))
addEventListener('keyup',e=>keys.delete(e.code))
addEventListener('pointerdown',e=>{
 if(!playing||tale.litAt!==null)return
 if(e.pointerType==='touch'&&e.target!==hint&&e.clientX<innerWidth*.45&&e.clientY>innerHeight*.52&&moveID==null){
  moveID=e.pointerId;cx=e.clientX;cy=e.clientY
  const radius=stick.offsetWidth/2;stick.style.left=clamp(cx-radius,6,innerWidth-2*radius-6)+'px';stick.style.top=clamp(cy-radius,6,innerHeight-2*radius-6)+'px'
 }else if(!document.pointerLockElement){
  lookID=e.pointerId;px=e.clientX;py=e.clientY
 }
})
addEventListener('mousemove',e=>{if(document.pointerLockElement)look(e.movementX*.002,e.movementY*.002)})
addEventListener('pointermove',e=>{
 if(press?.id===e.pointerId&&hypot(e.clientX-press.x,e.clientY-press.y)>10)press=null
 if(e.pointerId===moveID){
  let dx=e.clientX-cx,dy=e.clientY-cy,l=max(38,hypot(dx,dy))
  mx=dx/l;my=dy/l;stick.firstElementChild.style.transform='translate('+38*mx+'px,'+38*my+'px)'
 }else if(e.pointerId===lookID&&!document.pointerLockElement){
  let scale=2/min(innerHeight,innerWidth);look((e.clientX-px)*scale,(e.clientY-py)*scale);px=e.clientX;py=e.clientY
 }
})
for(let evt of ['pointerup','pointercancel'])addEventListener(evt,e=>{
 if(e.pointerId===moveID){mx=my=0;moveID=null;stick.style.left=stick.style.top='';stick.firstElementChild.style.transform=''}
 if(e.pointerId===lookID)lookID=null
})
function lock(){if(!touch&&!document.pointerLockElement)render.domElement.requestPointerLock?.()?.catch(()=>{})}
render.domElement.onclick=lock
$('main').onclick=()=>{
 if($('button').disabled||playing)return
 playing=true;document.body.classList.add('play');lock()
 last=performance.now()
 sound.start()
 lastAudio=sound.clock
 tale.say(0,time.value)
}
function fieldOfView(){
 if(cam.aspect>1)return 62
 const v=area===lantern?91:area===study?84:area===stair?84:playing?79:67
 return min(98,v+max(0,.5625-cam.aspect)*70)
}
function resize(){
 cam.aspect=innerWidth/innerHeight;cam.fov=fieldOfView();cam.updateProjectionMatrix()
 render.setPixelRatio(min(devicePixelRatio,limit,sqrt((touch?950000:2100000)/(innerWidth*innerHeight))))
 render.setSize(innerWidth,innerHeight)
}
const {stair,study,lantern,sky,lever,core,crystal}=interior({T,put,box,cyl,line,flush,wood,stone,iron,door,black,matte,glow,dome,ocean,rand,skyCode,uniform})
const tale=story({T,scene,study,lantern,glow,ground,center,base,glass,lamp,flame,core,crystal,lever,matte,put,cyl,box,flush,wood,iron,black,sea})
let area=scene,stepIndex=0,action=null,press=null,arrival=0
function enter(next,px,pz,angle,tilt){
 if(playing)sound.play('door')
 sound.place(next===scene?'outside':next===study?'study':next===stair?'stairs':'lamp')
 area=next;x=px;z=pz;yaw=angle;pitch=tilt;arrival=time.value;action=null
 reset()
 render.domElement.animate([{opacity:.04},{opacity:1}],{duration:360})
}
function climb(at){
 stepIndex=at;enter(stair,0,0,at*PI/16+.74,.07)
}
function interact(){
 if(playing&&action&&!tale.busy(time.value)&&tale.litAt===null){
  const current=action;action=null;current()
 }
}
addEventListener('keydown',e=>{if(!e.repeat&&['KeyE','Space'].includes(e.code))interact()})
addEventListener('pointerdown',e=>{
 if(playing&&e.pointerId!==moveID)press={id:e.pointerId,x:e.clientX,y:e.clientY}
})
addEventListener('pointerup',e=>{
 if(press?.id!==e.pointerId)return
 if(hypot(e.clientX-press.x,e.clientY-press.y)<9)interact()
 press=null
})
function navigate(f,r,s,dt){
 action=null
 let label='',tip='',eye=1.61
 const now=time.value,count=tale.count
 const pickup=(index,name)=>{label='Take '+name;action=()=>tale.collect(index,time.value)}
 if(tale.busy(now)){
  s=0;f=0;r=0
  if(tale.phase>0){
   const k=1-Math.exp(-5*dt)
   x*=1-k;z+=(2.12-z)*k
   yaw+=Math.atan2(-sin(yaw),cos(yaw))*k
   const tilt=tale.phase===3?-.48+.5*ease((now-tale.stepAt)/2.4):-.52
   pitch+=(tilt-pitch)*k
  }
 }
 const dx=s*(r*cos(yaw)-f*sin(yaw)),dz=-s*(f*cos(yaw)+r*sin(yaw))
 if(area===scene){
  z=clamp(z+dz,-18.78,15.35)
  x=center(z)+clamp(x+dx-center(z),-.86,.86)
  if(!count&&z< -4.6)x*=1-dt*5
  if(count&&z< -7.12&&z> -8.08)x=max(x,center(z)-.086)
  if(z<-16&&f>0)x+=(6-x)*ease((-z-16)/2)*min(1,dt*3)
  // Stop on the accessible side of the box so the fuse stays within reach.
  if(!count&&z< -5.61)z=-5.61
  if(!count&&z< -4.94){
   pickup(0,'fuse')
  }else if(!count&&elapsed>10)tip='Find the glow on the path'
  else if(z<-17.65){label='Enter lighthouse';action=()=>climb(0)}
  else if(count&&z> -9.6)tip='Follow the path to the lighthouse'
  else if(elapsed<6)tip=touch?'Left to walk · Drag right to look':'W A S D  to walk   ·   Mouse to look'
  eye=height(z)+1.63
 }else if(area===stair){
  const before=stepIndex
  stepIndex=clamp(before+f*dt*2.85,0,64)
  let a=stepIndex*PI/16
  yaw+=(stepIndex-before)*PI/16
  x=1.68*cos(a);z=-1.68*sin(a);eye+=stepIndex*.185
  if(stepIndex>=63.5){label='Enter keeper’s room';action=()=>enter(study,0,1.59,0,-.141)}
  else if(stepIndex<.2){label='Return outside';action=()=>enter(scene,6,-18.32,PI,-.19);tip='Walk forward to climb'}
  else if(stepIndex<12)tip='Keep walking forward to climb'
 }else{
  const room=area===study
  let nx=x+dx*.77,nz=z+dz*.77
  const limit=room?2.63:2.16,dist=hypot(nx,nz)
  if(dist>limit){nx*=limit/dist;nz*=limit/dist}
  if(room){
   if(Math.abs(nx)<1.56&&nz< -1.14)nz=-1.14
   if(abs(nx)<.61&&nz<-.57)nz=-.57
   if(nx< -1.62&&nz<.31&&nz> -1.38)nx=-1.62
   if(count===1&&hypot(nx-.045,nz+1.204)<1.89)pickup(1,'brass key')
   else if(nz>.6&&nx<-.61){label='Return to stairs';action=()=>climb(64)}
   else if(count===1)tip='Find the key in the top drawer'
   else if(nz>.6&&nx>.61){label='Climb to lamp room';action=()=>enter(lantern,0,2.14,0,-.08)}
   else tip='Take the right door opposite the desk'
  }else{
   if(dist<1.28){nx*=1.28/dist;nz*=1.28/dist}
   const nearHatch=nz>1.28&&abs(nx)<1.05
   if(nearHatch&&cos(yaw)<-.3){
    label='Return to keeper’s room';action=()=>enter(study,1.43,1.54,.45,-.16)
   }else if(count===2){
    if(hypot(nx-.515,nz-.76)<1.77)pickup(2,'lens cloth')
    else tip='Look beside the brass panel'
   }else if(nz>.8&&abs(nx)<1.3){
    label=['Unlock brass panel','Fit fuse','Polish lens','Turn the key'][tale.phase]
    action=()=>{tale.restore(time.value);reset()}
   }else tip='Return to the brass panel'
  }
  x=nx;z=nz
 }
 if(tale.busy(now)){
  action=null;label=''
  tip=['','Unlocking…','Fitting the fuse…','Clearing the glass…'][tale.phase]||''
 }
 const msg=[tip,label?(touch?'Tap  ·  ':'E  ·  ')+label:''].filter(Boolean).join('\n')
 if(hint.textContent!==msg)hint.textContent=msg
 hint.style.opacity=msg?1:0
 hint.classList.toggle('active',!!action)
 return eye
}

let last=performance.now(),lastAudio=null,frameTime=16,frames=0,limit=1.65
resize();addEventListener('resize',resize)
document.addEventListener('visibilitychange',()=>{last=performance.now()})
function frame(now){
 // Keep speech, the horn and the closing shot in sync even on slow GPUs.
 // Cap only the movement step, not the elapsed time of a transmission.
 const clock=sound.clock
 const delta=document.hidden?0:clock!==null&&lastAudio!==null
  ?max(0,clock-lastAudio):max(0,(now-last)*.001)
 lastAudio=clock
 let dt=min(.075,delta);last=now
 if(touch&&dt>0){
  frameTime+=.05*(dt*1000-frameTime)
  if(++frames>105&&frameTime>35&&render.getPixelRatio()>.8){
   limit=max(.8,render.getPixelRatio()*.8);resize();frames=0
  }
 }
 time.value+=delta;let t=time.value
 lamp.intensity=24+sin(t*5)+sin(t*8)
 let eye=height(z)+1.63
 if(playing&&tale.litAt===null){
  elapsed+=dt
  let f=keys.has('KeyW')-keys.has('KeyS')-my,r=keys.has('KeyD')-keys.has('KeyA')+mx
  let movement=hypot(f,r),s=dt*1.32/max(1,movement)
  const ox=x,oz=z,oldStep=stepIndex
  eye=navigate(f,r,s,dt)
  if(area===stair)sound.move('iron',Math.abs(stepIndex-oldStep)*.415)
  else if(movement>0)sound.move(area===scene&&z<-.5?'stone':area===lantern?'iron':'wood',hypot(x-ox,z-oz))
  walk+=min(1,movement)*dt*8;amount+=(min(1,movement)-amount)*dt*9
 }
 let intro=1-ease(elapsed/1.35),tall=cam.aspect<=1
 const target=fieldOfView()
 if(Math.abs(cam.fov-target)>.02){
  cam.fov+= (target-cam.fov)*(time.value-arrival<.12?1:dt*5)
  cam.updateProjectionMatrix()
 }
 cam.position.set(x,eye+.012*sin(t*1.52)+.036*amount*sin(walk),z)
 cam.rotation.set(pitch+intro*(tall?-.012:.074)+.002*sin(t),yaw+intro*(tall?-.07:.195+.007*sin(t*.28)),.003*amount*sin(walk*.5),'YXZ')
 if(tale.litAt!==null){
  const age=t-tale.litAt
  action=null
  document.body.classList.add('finale')
  if(age<4){
   cam.position.set(0,1.61,2.14)
   cam.rotation.set(-.52+.66*ease((age-.65)/2.2),0,0,'YXZ')
  }else{
   // Cut back to the view from the jetty for the answering signal.
   area=scene
   const k=ease((age-4)/17)
   cam.position.set(-.42+k*.74,3.04,13-2*k)
   cam.rotation.set(.185,-.18+.045*k,0,'YXZ')
  }
  if(age>=19&&tale.transmissionsComplete&&!document.body.classList.contains('finished')){
   sound.stop()
   document.body.classList.add('finished')
   if(document.pointerLockElement)document.exitPointerLock()
  }
 }
 if(playing){
  tale.update(t,cam)
  document.body.classList.toggle('inspecting',tale.busy(t))
 }
 dome.position.copy(cam.position)
 sky.position.copy(cam.position)
 render.render(area,cam)
 requestAnimationFrame(frame)
}
$('#again').onclick=()=>{
 reset();tale.reset();playing=false;elapsed=walk=amount=stepIndex=0
 enter(scene,0,14,0,.121)
 document.body.classList.remove('finished','finale','play')
 hint.textContent='';hint.style.opacity=0
}
T.DefaultLoadingManager.onLoad=async()=>{
 await Promise.all([document.fonts.ready,audioReady])
 frame(performance.now())
 $('button').textContent='Tap to begin';$('button').disabled=false
}
