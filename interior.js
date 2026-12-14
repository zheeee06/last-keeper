export function interior({T,put,box,cyl,line,flush,wood,stone,iron,door,black,matte,glow,dome,ocean,rand}){
 const {sin,cos,PI}=Math, V=(...args)=>new T.Vector3(...args)
 const brass=matte(0xb08043),paper=matte(0xe4cda2),enamel=matte(0xbad2cb),leather=matte(0x552c20)
 const lit=c=>new T.MeshBasicMaterial({color:c})
 const wick=lit(0xffe2a4),pane=lit(0x96bfd6),jade=lit(0x8ff8ed)
 const wall=stone.clone(),floor=wood.clone()
 for(const key of ['map','normalMap','roughnessMap']){
  wall[key]=stone[key].clone();wall[key].repeat.set(6,1.25)
  floor[key]=wood[key].clone();floor[key].repeat.set(.14,2.2)
 }
 const stair=new T.Scene(),study=new T.Scene(),lantern=new T.Scene()
 const rooms=[stair,study,lantern]
 function tor(m,x,y,z,r,t,flat=true){
  put(new T.TorusGeometry(r,t,8,48),m,x,y,z,1,flat?PI/2:0)
 }
 function disc(m,x,y,z,r,d=.02){put(new T.CylinderGeometry(r,r,d,32),m,x,y,z,1,PI/2)}
 function bulb(room,x,y,z,intensity){
  const light=new T.PointLight(0xffad55,intensity,5,1.8);light.position.set(x,y,z);room.add(light)
  let g=glow.clone();g.scale.setScalar(1.25);g.position.copy(light.position);room.add(g)
 }
 function shell(room,y,h,r){
  const g=new T.CylinderGeometry(r,r,h,72,1,true).scale(-1,1,1)
  const n=g.attributes.normal
  for(let i=0;i<n.count;i++)n.setXYZ(i,-n.getX(i),0,-n.getZ(i))
  wall.side=T.DoubleSide
  put(g,wall,0,y+h/2,0,.57)
  for(let v of [.12,h-.16])tor(iron,0,y+v,0,r-.06,.095)
 }
 function boards(r){
  for(let i=-12;i<=12;i++){
   const x=i*r/12
   box(floor,x,-.075,0,r/12-.006,.15,2*Math.sqrt(r*r-x*x)+.42,.32+rand()*.32)
  }
 }
 function windowAt(a,y,r){
  function piece(m,w,h,depth,inset,dx=0,dy=0){
   box(m,(r-inset)*sin(a)+dx*cos(a),y+dy,-(r-inset)*cos(a)+dx*sin(a),w,h,depth,1,0,-a)
  }
  piece(black,.92,1.57,.14,.08)
  piece(pane,.676,1.27,.04,.17)
  piece(iron,.046,1.31,.05,.21)
  for(let i of [-1,1])piece(iron,.7,.046,.05,.21,0,i*.23)
  piece(wood,1.05,.09,.38,.23,0,-.74)
 }
 for(let room of rooms){
  room.add(new T.HemisphereLight(0xb5d6ff,0x465974,room===stair?.78:1.1))
  const cool=new T.DirectionalLight(0xb3daff,1.2);cool.position.set(-2,3,-4);room.add(cool)
 }
 // Two turns of cast iron treads with a continuous handrail.
 for(let i=0;i<4;i++){
  shell(stair,i*4,4,2.68)
  for(let j=0;j<3;j++)windowAt(j*PI*2/3+.75,i*4+2,2.68)
 }
 cyl(black,0,8,0,.19,16)
 cyl(iron,0,-.12,0,2.7,.18)
 cyl(black,0,15.95,0,2.68,.1)
 const step=PI/16, rise=.185
 function radial(a,r,y){return V(r*cos(a),y,-r*sin(a))}
 for(let i=0;i<74;i++){
  const a=i*step,y=i*rise
  let tread=new T.CylinderGeometry(2.57,2.57,.078,5,1,false,PI/2+a-step*.5,step)
  put(tread,iron,0,y-.05,0,.64)
  let edge=radial(a-step*.48,1.63,y)
  box(brass,edge.x,y,edge.z,1.79,.023,.026,.75,0,a-step*.48)
  if(i%2===0){
   for(let r of [.84,2.43]){
    let p=radial(a,r,y)
    cyl(black,p.x,y+.5,p.z,.03,1.04)
    cyl(brass,p.x,y+.89,p.z,.047,.08)
   }
  }
  if(i%4===0)cyl(iron,0,y,0,.24,.17)
 }
 for(let r of [.84,2.43])for(let h of [.48,1.01])line(h===1.01?brass:black,Array.from({length:74},(_,i)=>radial(i*step,r,i*rise+h)),h===1.01?.046:.022,180)
 bulb(stair,.35,7.4,-.25,13)
 cyl(wick,.35,7.4,-.25,.09,.31)
 for(let dy of [-.18,.18])cyl(black,.35,7.4+dy,-.25,.13,.05)
 // Landing door at the head of the spiral
 const end=radial(13.66,1.68,13.17)
 box(black,end.x,end.y,end.z,1.94,2.66,.18,1,0,13.66)
 box(door,end.x+.12,end.y,end.z+.06,1.68,2.48,.16,1,0,13.66)
 box(jade,end.x+.23,end.y+.16,end.z+.11,.22,.038,.03,1,0,13.66)
 flush(stair)
 // Watch room
 shell(study,0,3.55,3.25);boards(3.25)
 cyl(wood,0,3.6,0,3.3,.13,3.3,48,.34)
 for(let x of [-2,-1,0,1,2])box(wood,x,3.37,0,.2,.25,2*Math.sqrt(10.6-x*x),.36)
 for(let a of [-1.43,-.52,.52,1.43])windowAt(a,2.04,3.25)
 for(let side of [-1,1]){
  const a=side*2.41
  function panel(m,w,h,d,dy,off,dx=0){
   box(m,off*sin(a)+dx*cos(a),dy,-off*cos(a)+dx*sin(a),w,h,d,1,0,-a)
  }
  panel(black,1.49,2.59,.2,1.29,3.04)
  panel(door,1.22,2.38,.15,1.19,2.91)
  for(let h of [.22,2.18])panel(iron,1.19,.109,.04,h,2.81)
  panel(brass,.15,.32,.1,1.13,2.79,.44)
  for(let sign of [-1,1])panel(jade,.18,.038,.025,1.61,2.81,sign*.145)
  panel(jade,.06,.06,.025,1.61+side*.083,2.81)
 }
 // Oak desk, drawer fronts and ring pulls.
 box(wood,0,.82,-1.99,2.57,.105,1.04)
 for(let x of [-1.08,1.08])for(let z of [-2.34,-1.62]){
  cyl(wood,x,.38,z,.088,.76,.054)
  cyl(brass,x,.062,z,.075,.108)
 }
 for(let i of [-1,0,1]){
  box(wood,i*.788,.661,-1.98,.774,.19,.83,.69)
  disc(brass,i*.788,.68,-1.55,.041)
  tor(brass,i*.788,.639,-1.518,.042,.007,false)
 }
 // Radio with brass tuning scale, cloth grille and knobs
 box(wood,.675,1.142,-2.08,.856,.53,.348,.62)
 box(black,.675,1.143,-1.90,.793,.455,.025)
 for(let i=0;i<19;i++)box(wood,.322+.021*i,1.143,-1.88,.011,.4,.016)
 box(brass,.884,1.237,-1.878,.29,.119,.02)
 box(paper,.884,1.237,-1.864,.26,.086,.012)
 for(let i=0;i<19;i++)box(black,.77+i*.0125,1.25,-1.854,.004,i%3?.025:.048,.005)
 box(leather,.91,1.233,-1.848,.008,.08,.005)
 for(let x of [.8,.97]){
  disc(brass,x,1.041,-1.862,.065,.05);disc(black,x,1.041,-1.824,.047,.036)
  box(paper,x,1.066,-1.802,.006,.029,.007)
 }
 line(black,[V(.39,1.42,-2.09),V(.42,1.52,-2.09),V(.92,1.52,-2.09),V(.95,1.42,-2.09)],.021)
 // Open logbook, loose papers and pencil
 for(let s of [-1,1]){
  box(leather,s*.164,.89,-1.728,.336,.026,.416)
  box(paper,s*.158,.922,-1.73,.31,.047,.386,.93,0,0,-s*.038)
  for(let i=0;i<13;i++)box(iron,s*.158,.948,-1.872+i*.022,.12+rand()*.126,.002,.002,.46,0,0,-s*.038)
 }
 box(brass,.38,.89,-1.69,.015,.015,.254,1,0,-.32)
 for(let i=0;i<5;i++)box(i%2?leather:door,-.27,.91+i*.07,-2.288,.405,.065,.288,1,0,rand()*.23)
 cyl(enamel,-.603,.982,-1.738,.103,.211,.088)
 cyl(black,-.603,1.09,-1.738,.096,.008)
 tor(enamel,-.603,1.096,-1.738,.102,.009)
 tor(enamel,-.712,.993,-1.738,.066,.016,false)
 // A single hurricane lamp
 const lx=-.936,lz=-2.15
 for(let [y,r,h] of [[.932,.169,.12],[1.013,.118,.055],[1.389,.176,.068],[1.46,.088,.103]])cyl(brass,lx,y,lz,r,h)
 put(new T.SphereGeometry(.124,24,16).scale(1,1.39,1),wick,lx,1.195,lz)
 for(let s of [-1,1])cyl(black,lx+s*.134,1.20,lz,.012,.338)
 tor(black,lx,1.556,lz,.136,.012,false)
 bulb(study,lx+.086,1.231,lz+.16,5.8)
 for(let i=0;i<3;i++){
  let x=-2.46+i*.093
  box(wood,x,.264+i*.508,-.48,.71,.501,.83,.6)
  for(let dx of [-.27,.27])box(iron,x+dx,.263+i*.508,-.48,.07,.51,.85)
 }
 flush(study)
 // Glazed lantern gallery with nested Fresnel prisms.
 const sky=dome.clone(),water=ocean.clone()
 water.position.y=-20;lantern.add(sky,water)
 boards(2.65)
 cyl(iron,0,3.73,0,2.72,.16,2.72,48)
 for(let i=0;i<16;i++){
  const a=PI*i/8,x=sin(a)*2.59,z=cos(a)*2.59
  box(iron,x,.335,z,1.07,.68,.124,1,0,a)
  cyl(black,x,1.87,z,.046,3.74)
  box(black,x*.5,3.53,z*.5,.083,.19,2.66,1,0,a)
 }
 for(let h of [.68,2.62,3.39])tor(black,0,h,0,2.59,.037)
 for(let [y,r,h] of [[.11,.82,.22],[.52,.54,.69],[.89,.813,.12],[1.01,.74,.089],[2.65,.76,.11],[2.78,.61,.16]])cyl(iron,0,y,0,r,h,r,48)
 const crystal=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:`varying vec3 norm,pos;
  void main(){norm=normal;pos=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 norm,pos;
  void main(){
    vec3 n=normalize(norm),v=normalize(pos-cameraPosition),r=reflect(v,n);
    float f=pow(1.-abs(dot(n,v)),3.);
    float bar=smoothstep(.04,.14,abs(sin(8.*atan(r.x,r.z))));
    float band=1.-smoothstep(.27,.65,abs(r.y));
    float shine=pow(max(0.,dot(r,normalize(vec3(-.62,.16,.78)))),14.);
    vec3 col=vec3(.055,.14,.185)+vec3(.33,.46,.52)*bar*band+vec3(.29,.32,.31)*f+vec3(.48,.34,.2)*shine;
    gl_FragColor=vec4(col,.63+.34*f);
  }`
 })
 cyl(black,0,1.84,0,.156,1.59)
 cyl(enamel,0,1.84,0,.222,.45,.222,32)
 for(let h of [1.555,2.123])cyl(brass,0,h,0,.26,.122)
 for(let i=0;i<26;i++){
  const y=1.06+i*.061
  tor(crystal,0,y,0,.63+.05*cos((y-1.83)*3.8),.042)
 }
 for(let i=0;i<8;i++){
  let a=i*PI/4
  cyl(brass,.719*sin(a),1.83,.719*cos(a),.024,1.69)
  cyl(brass,.72*sin(a),.977,.72*cos(a),.036,.081)
 }
 for(let h of [.24,.77,.947,1.064,2.61,2.82])tor(brass,0,h,0,h===.24||h===.77?.55:.742,.031)
 box(black,0,.53,.55,.46,.38,.096)
 disc(brass,0,.54,.61,.106,.05);disc(black,0,.54,.649,.082,.032)
 box(door,0,.018,1.84,1.18,.035,.92)
 for(let x of [-.46,.46])box(iron,x,.045,1.84,.071,.035,.9)
 flush(lantern)
 return {stair,study,lantern,sky}
}
