;(()=>{
const pocket=matchMedia('(max-width:760px), (pointer:coarse)').matches
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
if(pocket&&location.protocol!=='file:'&&(!window.DecompressionStream||/^(slow-)?2g$/.test(navigator.connection?.effectiveType)))return
if(navigator.connection?.saveData||navigator.deviceMemory<=2||reduce.matches)return
const loadScript=src=>new Promise((resolve,reject)=>{
 const script=document.createElement('script')
 script.onload=resolve;script.onerror=reject;script.src=src;document.head.append(script)
})
async function buffer(path){
 if(window.icedAssets)return Uint8Array.from(atob(window.icedAssets[path]),x=>x.charCodeAt(0)).buffer
 if(window.DecompressionStream){
  try{
   const url=pocket&&path==='studio.f16'?'softbox.bin':pocket&&path==='iced-out.glb'?'pocket.bin':path==='studio.f16'?'light.bin':path.replace('.glb','.bin')
   const response=await fetch(url+'?v=18',{priority:'low'})
   if(!response.ok)throw Error(url)
   const bytes=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
   if(bytes.byteLength<4)throw Error(url)
   return bytes
  }catch(e){if(pocket)throw e;console.warn('Using full resolution asset',path)}
 }
 const res=await fetch(path+"?v=14")
 if(!res.ok)throw Error(path)
 return res.arrayBuffer()
}
// Facets are cut in local space. Trace the entering ray to the pavilion,
// reflect at the nearest cut planes, then refract back out into the studio.
function brilliant(T,env,onyx){
 return new T.ShaderMaterial({
 uniforms:{studio:{value:env},onyx:{value:onyx}},
 vertexShader:`
 varying vec3 vIn,vN,vP;
 varying mat3 basis;
 void main(){
  mat4 world=modelMatrix*instanceMatrix;
  vec4 p=world*vec4(position,1.);
  basis=mat3(normalize(world[0].xyz),normalize(world[1].xyz),normalize(world[2].xyz));
  vIn=(p.xyz-cameraPosition)*basis;
  vP=position;vN=normal;
  gl_Position=projectionMatrix*viewMatrix*p;
 }`,
 fragmentShader:`
 uniform sampler2D studio; uniform bool onyx;
 varying vec3 vIn,vN,vP;
 varying mat3 basis;
 float lighting(vec3 d){
  d=normalize(basis*d);
  vec2 uv=vec2(atan(d.z,d.x)*0.15915494+.5,asin(clamp(d.y,-1.,1.))*.31830989+.5);
  float luminance=texture2D(studio,uv).r;
  float softbox=smoothstep(.03,.055,abs(d.x))*(1.-smoothstep(.215,.23,abs(d.x)));
  float strip=1.-smoothstep(.048,.062,abs(abs(d.y)-.48));
  return .04+softbox*.88+strip*2.7+luminance + 5.*smoothstep(.96,.975,abs(d.x)) + 2.5*smoothstep(.988,.995,abs(d.y));
 }
 vec3 cut(vec3 p){
  float a=(floor(atan(p.y,p.x)*2.546479)+.5)*.39269908;
  return normalize(vec3(.87*cos(a),.87*sin(a),-1.));
 }
 void main(){
  vec3 ray=normalize(vIn),n=normalize(vN);
  float eta=2.417;
  float F=.172+.828*pow(1.-clamp(dot(-ray,n),0.,1.),5.);
  float outside=lighting(reflect(ray,n));
  vec3 d=refract(ray,n,1./eta),p=vP;
  for(int j=0;j<2;j++){
   vec3 plane=cut(p+d*(.5+p.z));
   float t=dot(vec3(0.,0.,-.896)-p,plane)/max(.001,dot(d,plane));
   p+=d*clamp(t,.001,1.98);
   d=reflect(d,plane);
  }
  vec3 outDir=refract(d,vec3(0.,0.,-1.),eta);
  if(dot(outDir,outDir)<.1)outDir=reflect(d,cut(p));
  float internal=lighting(outDir)*.97+.19*lighting(reflect(d,cut(p)));
  float lum=mix(internal,outside,F)+.014;
  if(onyx)lum=.0018+.004*min(internal,1.)+.017*min(outside,1.)+.14*smoothstep(2.1,5.2,outside)+.6*max(0.,F-.36); gl_FragColor=vec4(vec3(lum),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`
 })
}
// Reader for the static GLB layout shipped with this site.
function unpack(T,bytes,root,env,chain){
 const view=new DataView(bytes),packed=view.getUint32(0,true)!==0x46546c67
 const size=view.getUint32(packed?0:12,true),offset=packed?4:20
 const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,offset,size)))
 function read(id){
  const a=doc.accessors[id],v=doc.bufferViews[a.bufferView],n={VEC3:3,VEC4:4,SCALAR:1}[a.type]
  const ArrayType={5126:Float32Array,5123:Uint16Array,5125:Uint32Array}[a.componentType]
  const start=(packed?4:28)+size+v.byteOffset,count=a.count*n
  if(!a.scale16)return new T.BufferAttribute(new ArrayType(bytes,start,count),n)
  // Two byte planes store per-axis differences. Restore 16-bit values before scaling.
  const raw=new Uint8Array(bytes,start,count*2),previous=new Int16Array(n),out=new ArrayType(count)
  for(let i=0;i<count;i++){
   previous[i%n]+=raw[i]|(raw[count+i]<<8)
   out[i]=previous[i%n]/a.scale16
  }
  return new T.BufferAttribute(out,n)
 }
 for(const node of doc.nodes){
  const p=doc.meshes[node.mesh].primitives[0],g=new T.BufferGeometry()
  g.setAttribute('position',read(p.attributes.POSITION))
  g.setAttribute('normal',read(p.attributes.NORMAL))
  g.setIndex(read(p.indices))
  const inst=node.extensions?.EXT_mesh_gpu_instancing
  let mesh
  if(inst){
   let a=inst.attributes,xyz=read(a.TRANSLATION),q=read(a.ROTATION),s=read(a.SCALE)
   mesh=new T.InstancedMesh(g,node.name==='Bezel'?new T.MeshStandardMaterial({color:chain?0x393939:0xbcbcbc,roughness:.22,metalness:1}):brilliant(T,env,chain||node.name==="BlackIce"),xyz.count)
   const m=new T.Matrix4(),v=new T.Vector3(),scale=new T.Vector3(),r=new T.Quaternion()
   for(let i=0;i<xyz.count;i++)mesh.setMatrixAt(i,m.compose(v.fromBufferAttribute(xyz,i),r.fromBufferAttribute(q,i),scale.fromBufferAttribute(s,i)))
   if(node.name==='Brilliant')accents(T,root,xyz)
  }else{
   const a=doc.materials[p.material].pbrMetallicRoughness
   mesh=new T.Mesh(g,new T.MeshStandardMaterial({color:new T.Color().fromArray(a.baseColorFactor),metalness:a.metallicFactor,roughness:node.name==='Chrome'?.132:a.roughnessFactor,envMapIntensity:1.04}))
  }
  mesh.name=node.name;root.add(mesh)
 }
}
function accents(T,root,xyz){
 const g=new T.BufferGeometry(),pts=[]
 for(let i=0;i<xyz.count;i+=9)pts.push(xyz.getX(i),xyz.getY(i),xyz.getZ(i)+.026)
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`
 varying float strength;
 void main(){
  vec4 p=modelViewMatrix*vec4(position,1.);
  vec3 facet=normalize(vec3(.48*sin(position.y*94.),.42*cos(position.x*73.),1.));
  vec3 reflected=reflect(normalize(p.xyz),normalMatrix*facet);
  float focus=dot(reflected,normalize(vec3(.42,.46,1.)));
  strength=smoothstep(.91,.993,focus);
  gl_PointSize=clamp(1100./(-p.z),18.,90.)*strength;
  gl_Position=projectionMatrix*p;
 }`,
 fragmentShader:`
 varying float strength;
 void main(){
  vec2 q=abs(gl_PointCoord-.5)*2.;
  float halo=pow(max(0.,1.-length(q)),5.);
  float rays=exp(-min(q.x,q.y)*36.)*pow(max(0.,1.-max(q.x,q.y)),2.);
  gl_FragColor=vec4(vec3(1.),strength*(halo+.92*rays));
 }`})
 root.add(new T.Points(g,mat))
}
let runtime,lightData
async function mount(el){
 const chain=el.id==='chain',canvas=el.querySelector('canvas')
 if(!window.WebGL2RenderingContext)return
 if(!runtime)runtime=Promise.all([window.THREE||loadScript('three.min.js'),location.protocol==='file:'?loadScript('offline.js'):null])
 if(location.protocol==='file:')await runtime
 if(!lightData)lightData=buffer('studio.f16')
 const [glb,hdr]=await Promise.all([buffer(chain?'chain.glb':'iced-out.glb'),lightData,runtime])
 if(document.hidden)await new Promise(resolve=>document.addEventListener('visibilitychange',resolve,{once:true}))
 const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
 if(!context)return
 const T=THREE,renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(26,1,.04,48),root=new T.Group()

 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1
 scene.add(root)
 const width=hdr.byteLength===65536?256:hdr.byteLength===262144?512:1024,height=width/2
 const env=new T.DataTexture(new Uint16Array(hdr),width,height,T.RedFormat,T.HalfFloatType)
 env.flipY=true;env.minFilter=env.magFilter=T.LinearFilter;env.needsUpdate=true
 const rgba=new Uint16Array(width*height*4),mono=env.image.data
 for(let i=0;i<mono.length;i++){let k=i*4;const x=(i%width)*1024/width,y=Math.floor(i/width)*512/height
  const panel=(y>146&&y<360&&((x>716&&x<739)||(x>780&&x<788)||(x>821&&x<865)||(x>386&&x<401)||(x>120&&x<159)))
  rgba[k]=rgba[k+1]=rgba[k+2]=panel?T.DataUtils.toHalfFloat(2.8):mono[i];rgba[k+3]=15360}
 const map=new T.DataTexture(rgba,width,height,T.RGBAFormat,T.HalfFloatType)
 map.flipY=true;map.mapping=T.EquirectangularReflectionMapping;map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true
 if(pocket)await new Promise(requestAnimationFrame)
 const pmrem=new T.PMREMGenerator(renderer)
 scene.environment=pmrem.fromEquirectangular(map).texture;map.dispose();pmrem.dispose()
 if(pocket)await new Promise(requestAnimationFrame)
 unpack(T,glb,root,env,chain)
 const key=new T.DirectionalLight(0xffffff,1.9);scene.add(key)
 const fill=new T.DirectionalLight(0xffffff,1.1);fill.position.set(-4,1,-2);scene.add(fill)
 let drag=false,last=0,spin=0,px=0,py=0,rot=.1,tilt=.1,prev=0,start=null
 const enlarge=el.querySelector('#enlarge,.zoom')
 let detail=false,manual=0,fromY=0
 const skip=()=>{start=-5000}
 function toggle(on){
  detail=on;skip();fromY=scrollY
  if(enlarge){enlarge.innerHTML=on?'ОБЩИЙ <svg class="mt-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12H20"/></svg>':'МАКРО <svg class="mt-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12H20M12 4V20"/></svg>';enlarge.setAttribute('aria-pressed',String(on))}
 }
 const turn=el.querySelector('.reverse')
 if(turn)turn.onclick=()=>{
  const back=Math.cos(spin)>0
  spin=Math.round((spin-(back?Math.PI:0))/(2*Math.PI))*2*Math.PI+(back?Math.PI:0)
  toggle(back)
 }
 if(enlarge)enlarge.onclick=()=>toggle(!detail)
 el.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
 canvas.onpointerdown=e=>{skip();drag=true;last=e.clientX;canvas.setPointerCapture(e.pointerId)}
 el.onlostpointercapture=()=>drag=false
 window.addEventListener('pointermove',e=>{if(drag){spin+=(e.clientX-last)*.024;last=e.clientX}else if(e.pointerType==='mouse'){px=e.clientX/innerWidth-.5;py=e.clientY/innerHeight-.5}})
 el.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){skip();e.preventDefault();spin+=e.key==='ArrowRight'?.45:-.45}}
 let lastSize=''
 function resize(){
  const size=el.clientWidth+'x'+el.clientHeight+'@'+devicePixelRatio
  if(lastSize===size||!el.clientWidth)return
  lastSize=size
  renderer.setPixelRatio(Math.min(devicePixelRatio,pocket?1.35:2,1380/el.clientWidth));renderer.setSize(el.clientWidth,el.clientHeight,false)}
 resize()
 if(window.ResizeObserver)new ResizeObserver(resize).observe(el)
 window.addEventListener('resize',resize)
 const smooth=x=>x*x*(3-2*x)
 const clamp=x=>Math.max(0,Math.min(x,1))
 let visible=true,request=0,covered=!!document.querySelector('dialog[open]')
 const overlays=new MutationObserver(()=>{covered=!!document.querySelector('dialog[open]');queue()})
 document.querySelectorAll('dialog').forEach(d=>overlays.observe(d,{attributes:true,attributeFilter:['open']}))
 function queue(){if(!covered&&!request&&visible&&!document.hidden&&!reduce.matches)request=requestAnimationFrame(frame)}
 function frame(time){
  request=0
  if(covered||!visible||document.hidden||reduce.matches)return
  queue()
  if(time-prev<(pocket?32:15))return
  const dt=Math.min(.09,(time-prev)/1000);prev=time
  if(start===null)start=pocket||time>2600?-5000:Math.max(time,530)
  if(scrollY>3||chain)skip()
  const t=time*.001,elapsed=(time-start)*.001,mobile=innerWidth<761
  let zoom=smooth(clamp(elapsed/.72))*(1-smooth(clamp((elapsed-.72)/1.44)))
  if(detail&&Math.abs(scrollY-fromY)>12)toggle(false)
  manual+=((detail?1:0)-manual)*(1-Math.exp(-dt*5.7))
  zoom=Math.max(zoom,manual)
  const s=smooth(clamp(scrollY/(innerHeight*(mobile?.72:.90))))
  rot+=(spin+(chain?0:.125)+px*.83+.085*Math.sin(t*.92)+s*(chain?0:2*Math.PI)-rot)*(1-Math.exp(-dt*9))
  tilt+=(.105+py*.48-tilt)*(1-Math.exp(-dt*8))
  root.rotation.set(tilt,rot,-.46+s*.77+.041*Math.sin(t)+zoom*.29,'ZXY')
  root.position.y=.095*Math.sin(t*1.65)
  const target=new T.Vector3(0,.751,.654).applyQuaternion(root.quaternion).add(root.position)
  camera.position.set(target.x*zoom,target.y*zoom,15.9-zoom*12.23)
  if(chain){
   if(turn){
    const label=Math.cos(spin)>0?'ГРАВИРОВКА':'ЛИЦЕВАЯ'
    if(turn.textContent!==label)turn.textContent=label
   }
   const bounds=el.getBoundingClientRect()
   const reveal=smooth(clamp((innerHeight-bounds.top)/(bounds.height*.84)))
   root.rotation.set(tilt-.18,rot+.92*(1-reveal),-.12+.05*Math.sin(t*.87)+.25*(1-reveal),'ZXY')
   root.position.y=.075*Math.sin(t*1.35)-.35*(1-reveal)
   const focus=new T.Vector3(0,-1.945,.20).applyQuaternion(root.quaternion).add(root.position)
   camera.position.set(focus.x*zoom,focus.y*zoom,16.7-zoom*7.55)
   root.scale.setScalar(.85+.15*reveal)
  }
  camera.updateProjectionMatrix()
  const night=document.body.classList.contains('night')
  renderer.toneMappingExposure=night?.58:1.1
  key.intensity=night?4.6:1.9
  key.position.set(4*Math.cos(t*.78),night?-2:5,4)
  renderer.render(scene,camera)
  if(!el.classList.contains('live')){el.classList.add('live');if(!chain)window.dispatchEvent(new Event('clipper-ready'))}
  el.classList.toggle('macro',zoom>.03);el.classList.toggle('inspecting',manual>.01)
 }
 const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;queue()})
 observer.observe(el)
 document.addEventListener('visibilitychange',queue)
 reduce.addEventListener('change',()=>{el.classList.toggle('live',!reduce.matches);queue()})
 canvas.addEventListener('webglcontextlost',()=>{visible=false;el.classList.remove('live')})
 canvas.addEventListener('webglcontextrestored',()=>{visible=true;queue()})
 queue()
}
const lazy=new IntersectionObserver(entries=>{
 for(const entry of entries)if(entry.isIntersecting){
  lazy.unobserve(entry.target)
  const load=()=>mount(entry.target).catch(console.warn)
  if(!pocket||entry.target.id==='chain')requestAnimationFrame(load)
  else {
   const poster=entry.target.querySelector('img')
   const ready=poster.decode?poster.decode().catch(()=>{}):Promise.resolve()
   Promise.race([ready,new Promise(resolve=>setTimeout(resolve,900))]).then(()=>requestAnimationFrame(()=>requestAnimationFrame(load)))
  }
 }
},{rootMargin:'0px 0px -3% 0px'})
document.querySelectorAll('#machine,#chain').forEach(el=>lazy.observe(el))
})()
