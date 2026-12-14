// All rooms sample the same rolling dusk sky. The small panes use a distant
// waterline and fog banks rather than rendering the island a second time.
export function windows(T,skyCode,uniform){
 return new T.ShaderMaterial({uniforms:uniform,
 vertexShader:`varying vec3 place;varying vec2 st;
 void main(){place=position;st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:skyCode+`
 uniform sampler2D noiseMap;
 varying vec3 place; varying vec2 st;
 void main(){
  vec3 ray=normalize(place-cameraPosition);
  vec2 salt=texture2D(noiseMap,st*vec2(.7,1.6)).rb-.5;
  ray.xy+=salt*.009;
  float u=atan(ray.x,-ray.z);
  float h=ray.y+.048;
  float fog=texture2D(noiseMap,vec2(u*.52-clock*.003,h*3.4)).b;
  vec3 col=sky(ray)*vec3(.405,.414,.445);
  float ridge=.032*sin(11.*u)+.022*sin(23.*u)+.008*sin(82.*u);
  col*=.70+.30*smoothstep(ridge-.006,ridge+.006,h);
  float sea=texture2D(noiseMap,vec2(u*1.6,h*42.+clock*.085)).b;
  col=mix(col,vec3(.089,.132,.168)+sea*.118,1.-smoothstep(-.045,.0,h));
  col=mix(col,vec3(.35,.385,.42),fog*.66*exp(-abs(h)*6.));
  vec2 edge=min(st,1.-st);
  col+=salt.y*.05+(.05+salt.y*.13)*(1.-smoothstep(.0,.085,min(edge.x,edge.y)));
  gl_FragColor=vec4(col,1.);
 }`})
}

// Copy the lit room once, only when the lens is visible. Each facet offsets
// the background sample along its refracted ray in camera space.
export function fresnel(T){
 const size=new T.Vector2()
 const background={value:null}
 const material=new T.ShaderMaterial({
  uniforms:{background,size:{value:size},salt:{value:.25}},transparent:true,depthWrite:true,
  vertexShader:`varying vec3 norm,pos;
   void main(){norm=normal;pos=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 norm,pos;
   uniform float salt;uniform sampler2D background;uniform vec2 size;
   void main(){
    vec3 n=normalize(norm),v=normalize(pos-cameraPosition),r=reflect(v,n);
    vec3 bend=mat3(viewMatrix)*(refract(v,n,1./1.49)-v);
    vec2 uv=(gl_FragCoord.xy+bend.xy*size.y*.018)/size;
    vec3 behind=texture2D(background,clamp(uv,.002,.998)).rgb;
    float f=.045+.48*pow(1.-abs(dot(n,v)),4.);
    float windowLight=smoothstep(.1,.2,abs(sin(8.*atan(r.x,r.z))))*(1.-smoothstep(.1,.72,abs(r.y)));
    float shine=pow(max(0.,dot(r,normalize(vec3(-.68,.27,.8)))),32.);
    vec3 refl=vec3(.16,.17,.19)+vec3(.63,.62,.59)*windowLight;
    vec3 col=mix(behind,refl,f)+windowLight*.059+vec3(.28,.211,.135)*shine;
    float film=sin(pos.y*42.+pos.x*18.)*.16+.28;
    gl_FragColor=vec4(mix(col,vec3(.68,.649,.59),salt*film),1.);
   }`
 })
 material.onBeforeRender=renderer=>{
  renderer.getDrawingBufferSize(size)
  const old=background.value
  if(!old||old.image.width!==size.x||old.image.height!==size.y){
   old?.dispose()
   const tex=new T.FramebufferTexture(size.x,size.y)
   tex.minFilter=tex.magFilter=T.LinearFilter
   background.value=tex
  }
  renderer.copyFramebufferToTexture(background.value)
 }
 return material
}
