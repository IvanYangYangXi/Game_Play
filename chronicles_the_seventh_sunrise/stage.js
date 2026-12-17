'use strict'
const assets={},plates={},loader=new GLTFLoader()
const list='sui lan li caixia captain clerk smith elder runner officer diver doctor arcade bollard post owl plinth cache column tram manta warden crown'.split(' ')
const IDs=['sui','lan','li'], pages=['port','marsh','salt','foundry','abyss','radio','sun']
const setFiles=window.FILES||{}
function tailorMaterial(material){
 // Fabric fuzz and satin pick up a narrow warm/cool rim under the opposite
 // shoulders. Normal and view direction are both in view space.
 material.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   float railVelvet=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
   vec3 railEdge=mix(vec3(.18,.31,.48),vec3(.58,.35,.155),smoothstep(-.3,.45,normal.x));
   outgoingLight+=railEdge*railVelvet*(.22+.36*max(normal.y,0.));
   #include <opaque_fragment>`)
 }
 material.customProgramCacheKey=()=>'sunrail-fabric-1'
}
const qualityProfiles={
 low:{shadow:1024,reflection:0,dpr:1,budget:1450000,interval:Infinity},
 high:{shadow:2048,reflection:640,dpr:1.45,budget:3200000,interval:40},
 film:{shadow:3072,reflection:1152,dpr:2,budget:8500000,interval:0}
}
const graphics={mode:'auto',tier:'high',fps:0,start:0,frames:0,slow:0,fast:0,previous:0,clock:0,passCalls:0,passTriangles:0}
try{
 const pref=localStorage.getItem('sunrail.render.v3')
 if(Object.hasOwn(qualityProfiles,pref))graphics.mode=graphics.tier=pref
}catch{}
function qualityStats(){
 const q=graphics,p=qualityProfiles[q.tier],w=innerWidth,h=innerHeight
 const dpr=Math.min(globalThis.devicePixelRatio||1,p.dpr,Math.max(.5,Math.sqrt(p.budget/Math.max(w*h,1))))
 const stats=renderer.info?.render
 return {mode:q.mode,tier:q.tier,fps:q.fps,dpr,shadow:p.shadow,reflection:p.reflection,calls:(stats?.calls||0)+q.passCalls,
  triangles:Math.round((stats?.triangles||0)+q.passTriangles),width:Math.floor(w*dpr),height:Math.floor(h*dpr)}
}
function applyQuality(tier){
 const q=graphics,p=qualityProfiles[tier]
 q.tier=tier;q.slow=q.fast=q.frames=q.start=0
 if(sun.shadow.mapSize.x!==p.shadow){
  sun.shadow.map?.depthTexture?.dispose();sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.set(p.shadow,p.shadow)
 }
 sun.shadow.radius=tier==='film'?3.7:tier==='low'?1.5:2.65
 sun.shadow.normalBias=Math.max(.008,23/p.shadow)
 if(mirrorSurface.target&&mirrorSurface.target.width!==p.reflection){
  mirrorSurface.target.dispose();mirrorSurface.target=null
  mirrorUniforms.railMirror.value=null;mirrorUniforms.railReflection.value=0
 }
 renderer.setPixelRatio?.(qualityStats().dpr)
 if(typeof dirty!=='undefined')dirty=true
}
function qualitySet(mode){
 if(mode!=='auto'&&!Object.hasOwn(qualityProfiles,mode))throw new RangeError('未知画质选项')
 graphics.mode=mode
 try{localStorage.setItem('sunrail.render.v3',mode)}catch{}
 applyQuality(mode==='auto'?'high':mode)
 return qualityStats()
}
function qualityFrame(ms){
 const q=graphics,dt=ms-q.previous
 q.previous=ms;q.clock=ms
 if(!q.ready){q.ready=true;applyQuality(q.tier)}
 if(document.hidden||panel||!player||dt<=0||dt>1000){q.start=q.frames=q.slow=q.fast=0;return}
 if(!q.start){q.start=ms;return}
 q.frames++
 const elapsed=ms-q.start
 if(elapsed<950)return
 q.fps=Math.round(q.frames*1000/elapsed);q.frames=0;q.start=ms
 if(q.mode!=='auto')return
 q.slow=q.fps<34?q.slow+elapsed:0;q.fast=q.fps>54?q.fast+elapsed:0
 if(q.tier==='high'&&q.slow>3600)applyQuality('low')
 else if(q.tier==='low'&&q.fast>12000)applyQuality('high')
}
function src(name){return setFiles[name]||name}
// Retry a transient CDN failure, never re-parse a broken inlined asset.
async function stationAsset(reader,name){
 const path=src(name),remote=path===name&&/^https?:$/.test(location.protocol)
 for(let attempt=0;;attempt++){
  try{return await reader.loadAsync(attempt?path+'?retry='+attempt+'-'+Date.now():path)}
  catch(err){
   if(!remote||attempt>=2)throw new Error(name+' 加载失败',{cause:err})
   await new Promise(resolve=>setTimeout(resolve,attempt?1150:320))
  }
 }
}
async function preload(){
 const txt=document.querySelector('#loading')
 let count=0,failed=false
 function progress(){if(failed)return;txt.textContent='中央站  /  '+Math.round(++count*100/(list.length+pages.length+2))+'%'}
 try{
  await Promise.all([...[...pages,'hall7','defocus7'].map(async n=>{
   let tex=await stationAsset(new T.TextureLoader(),n+'.webp')
   tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;plates[n]=tex;progress()
  }),...list.map(async n=>{
   const gltf=await stationAsset(loader,n+'.glb'),root=gltf.scene
   const size=new T.Box3().setFromObject(root).getSize(V())
   root.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.frustumCulled=!o.isSkinnedMesh
    if(n==='caixia'){o.material.envMapIntensity=.51;o.material.color.multiplyScalar(.76);o.material.roughness=.39;if(o.material.map)o.material.map.anisotropy=8;return}
    const figure=IDs.includes(n),enamel=['tram','column','post','warden','manta','crown','owl'].includes(n)
    o.material.roughness=clamp(o.material.roughness??.7,figure?.54:enamel?.33:.57,figure?.78:enamel?.57:.86)
    o.material.metalness=clamp(o.material.metalness??0,enamel?.19:0,enamel?.56:.29)
    o.material.envMapIntensity=figure?.38:.63
    o.material.normalScale?.set(.66,.66)
    if(o.material.map)o.material.map.anisotropy=4
    if(figure&&o.material.isMeshStandardMaterial){tailorMaterial(o.material);finishPortrait(o)}
   }})
   assets[n]={root,size,clips:gltf.animations};progress()
  })])
  await Promise.all([Study6.load(),JourneyAccount.ready])
  readJourney()
  txt.remove();resize();title()
  if(location.hash==='#school')Coach.open()
  const review=location.hash.match(/^#motion(?:\/(\d{1,2})(?:\/(\d{1,4}))?)?$/)
  if(review){
   openRoster(0,3,clamp(+(review[1]??1),0,clipLabels.length-1))
   dossier.a[0].carryPreview=true;FiveView.start()
   if(review[2]!=null)FiveView.goFrame(+review[2])
   else FiveView.rate(.5)
  }
  requestAnimationFrame(frame)
 }catch(e){
  failed=true;console.error(e)
  txt.textContent='未能加载车站　/　'+String(e?.message||'请检查网络后重试').slice(0,96)
  const again=document.createElement('button');again.className='btn';again.textContent='重新加载'
  again.onclick=()=>location.reload();txt.append(again)
 }
}
const radial=(color,soft)=>{
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128
 const c=canvas.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,color);g.addColorStop(.42,soft);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,128,128)
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;return tex
}
const footprint=new T.MeshBasicMaterial({map:radial('#060a0cc9','#080b1077'),transparent:true,depthWrite:false,toneMapped:false})
const amberGlow=radial('#fff2bcd9','#e592362c')
const flareMat=new T.SpriteMaterial({map:amberGlow,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false})
function glow(p,x,y,z,w){
 let o=new T.Sprite(flareMat);o.position.set(x,y,z);o.scale.set(w,w,1);p.add(o);return o
}
const tilePlane=new T.PlaneGeometry(1,1)
const flareBatchMat=new T.MeshBasicMaterial({map:amberGlow,color:0xffedcb,transparent:true,opacity:.97,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false})
flareBatchMat.onBeforeCompile=s=>{
 // The instance's basis stores radius; replace local XY with the active
 // camera's XY in view space (including the reflected and cinematic cameras).
 s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`
  vec4 mvPosition=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
  mvPosition.xy+=position.xy*vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));
  gl_Position=projectionMatrix*mvPosition;`)
}
function instanceDetails(){
 // Shared low-cost mesh and a single draw per material, with no lost
 // actor movement. Only direct terrain children are guaranteed static.
 for(const [match,material] of [[flareMat,flareBatchMat],[footprint,footprint]]){
  const group=terrain.children.filter(o=>o.material===match)
  if(group.length<2)continue
  const inst=new T.InstancedMesh(tilePlane,material,group.length)
  group.forEach((o,i)=>{o.updateMatrix();inst.setMatrixAt(i,o.matrix);o.removeFromParent()})
  inst.instanceMatrix.needsUpdate=true;inst.computeBoundingSphere();terrain.add(inst)
  if(match===footprint)mirrorSurface.hide.push(inst)
 }
}
function contact(p,x,z,w,d=w){
 let o=mesh(p,tilePlane,footprint,x,.027,z,w,d,1,false);o.rotation.x=-PI/2;return o
}
function prop(p,n,x,z,h,angle=0,y=0){
 let {root,size}=assets[n],o=root.clone()
 o.position.set(x,y,z);o.scale.setScalar(h/size.y);o.rotation.y=angle;p.add(o)
 if(p===terrain&&n!=='bollard')registerOccluder(o)
 return o
}
function actor(k,p=scene){
 const root=grp(p),sk=copyRig(assets[IDs[k]].root),j={}
 root.add(sk);sk.traverse(o=>{if(o.isBone)j[o.name]=o})
 const mixer=new T.AnimationMixer(sk),actions=assets[IDs[k]].clips.map(c=>mixer.clipAction(c))
 contact(root,0,0,1.24,.79)
 return {root,j,k,cycle:0,actions,mixer,rest:j.hips.position.y}
}
function pose(a,time,run=0,strike=0,guard=0,roll=0,combo=0){
 const {j,k}=a
 const ix=roll>0?4:guard?3:strike>0?2:run?1:0
 const action=a.actions[ix]
 if(a.last!==ix){a.mixer.stopAllAction();action.play();a.last=ix}
 const u=ix===4?roll:ix===3?.48:ix===2?strike:ix===1?(a.cycle+=.22)/TAU%1:time/3.2%1
 action.time=Math.min(.9999,u)*action.getClip().duration;a.mixer.update(0)
 if(ix===2){
  let s=combo%2?-1:1,hit=sin(PI*u),wind=sin(TAU*u)
  j.hips.rotation.y=combo===2&&k===0?TAU*u:0
  j.body.rotation.y=s*wind*(k===1?.42:1.2);j.head.rotation.y=-j.body.rotation.y*.57
  j.hips.position.y=a.rest-hit*(k===2?.21:.115)
  for(let side of [-1,1]){
   let arm=j['arm'+side],elbow=j['hand'+side]
   arm.rotation.set(-hit*(k===1?1.58:k===2?1.98:side===s?1.26:.66),-side*hit*.25,side*(-.255+hit*(k===0?.75:.28)))
   elbow.rotation.set(-.21-hit*.47,0,0);j['leg'+side].rotation.x=side*s*hit*.46
  }
 }
 if(ix===3)for(let s of [-1,1])j['hand'+s].rotation.z=-s*.55
}
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.13
hemi.color.set(0xd7ebff);hemi.groundColor.set(0x998577)
sun.position.set(-17,26,-19);sun.shadow.radius=3;sun.shadow.bias=-.00016
const rim=new T.DirectionalLight(0xffdfb5,1.5);rim.position.set(5,7,8);scene.add(rim)
// Both surfaces use a single reflected view. The paving defines y=0; the
// sea is only 38 cm lower, so its rough reflection reuses the same projective
// coordinates rather than issuing another full scene pass.
const mirrorUniforms={railMirror:{value:null},railReflection:{value:0},railMatrix:{value:new T.Matrix4},railStep:{value:new T.Vector2()}}
const mirrorSurface={target:null,hide:[],at:-Infinity,lastCamera:null,look:V(),busy:false}
const grazelight=new T.PointLight(0xffb671,7.2,9,2)
scene.add(grazelight)
const mirrorOrtho=new T.OrthographicCamera(),mirrorPersp=new T.PerspectiveCamera()
const mirrorBias=new T.Matrix4().set(.5,0,0,.5, 0,.5,0,.5, 0,0,.5,.5, 0,0,0,1)
function reflectDistrict(r,s,eye,target){
 const m=mirrorSurface,q=graphics,uniforms=mirrorUniforms
 if(m.busy||target)return
 q.passCalls=q.passTriangles=0
 const profile=qualityProfiles[q.tier],size=profile.reflection
 if(!terrain||!size||eye.position.y<.04){uniforms.railReflection.value=0;return}
 const h=clamp(Math.round(size*innerHeight/innerWidth),128,1536)
 if(!m.target||m.target.width!==size||m.target.height!==h){
  m.target?.dispose()
  m.target=new T.WebGLRenderTarget(size,h,{depthBuffer:true,stencilBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter})
  uniforms.railMirror.value=m.target.texture;uniforms.railStep.value.set(1/size,1/h);m.at=-Infinity
 }
 if(m.lastCamera===eye&&q.clock-m.at<profile.interval)return
 m.lastCamera=eye;m.at=q.clock
 const copy=eye.isOrthographicCamera?mirrorOrtho:mirrorPersp
 copy.position.setFromMatrixPosition(eye.matrixWorld);copy.position.y*=-1
 m.look.set(0,0,-1).transformDirection(eye.matrixWorld);m.look.y*=-1
 copy.up.set(0,1,0).transformDirection(eye.matrixWorld);copy.up.y*=-1
 copy.lookAt(m.look.add(copy.position))
 copy.near=eye.near;copy.far=eye.far
 copy.projectionMatrix.copy(eye.projectionMatrix)
 copy.projectionMatrixInverse.copy(copy.projectionMatrix).invert()
 copy.updateMatrixWorld()
 uniforms.railMatrix.value.copy(mirrorBias).multiply(copy.projectionMatrix).multiply(copy.matrixWorldInverse)
 const auto=r.shadowMap.autoUpdate,needs=r.shadowMap.needsUpdate
 const visible=[]
 m.busy=true
 try{
  for(const obj of m.hide)if(obj.visible){visible.push(obj);obj.visible=false}
  // The very first pass after a tier switch needs a valid shadow sampler.
  r.shadowMap.autoUpdate=!sun.shadow.map;r.shadowMap.needsUpdate=false
  r.setRenderTarget(m.target)
  r.render(s,copy)
  q.passCalls=r.info.render.calls;q.passTriangles=r.info.render.triangles
  uniforms.railReflection.value=q.tier==='film'?1:.83
 }finally{
  r.setRenderTarget(target)
  r.shadowMap.autoUpdate=auto;r.shadowMap.needsUpdate=needs
  for(const obj of visible)obj.visible=true
  m.busy=false
 }
}
scene.onBeforeRender=reflectDistrict
const mirrorCode=`
 uniform sampler2D railMirror;
 uniform float railReflection;
 uniform mat4 railMatrix;
 uniform vec2 railStep;
 vec4 railSample(vec3 p,vec2 shift,float rough){
  vec4 q=railMatrix*vec4(p,1.);
  vec2 uv=q.xy/max(q.w,.0001)+shift;
  vec2 border=min(uv,1.-uv);
  float weight=railReflection*smoothstep(.0,.053,min(border.x,border.y))*step(.0001,q.w);
  vec2 spread=railStep*rough;
  vec3 c=texture2D(railMirror,uv).rgb*.44;
  c+=texture2D(railMirror,uv+spread*vec2(.66,1.)).rgb*.14;
  c+=texture2D(railMirror,uv-spread*vec2(.66,1.)).rgb*.14;
  c+=texture2D(railMirror,uv+spread*vec2(.66,-1.)).rgb*.14;
  c+=texture2D(railMirror,uv-spread*vec2(.66,-1.)).rgb*.14;
  return vec4(c,weight);
 }`
const pool=new T.ShaderMaterial({uniforms:{...mirrorUniforms,time:{value:0},reflection:{value:null},tint:{value:new T.Color(0x18425a)},horizon:{value:new T.Color()}},vertexShader:`
 varying vec3 wp;
 void main(){vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:mirrorCode+`
 varying vec3 wp; uniform float time;uniform sampler2D reflection; uniform vec3 tint,horizon;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x),f.y);
 }
 void main(){
  vec2 p=wp.xz;float t=time*.44;
  float n=noise(p*vec2(2.,6.)+t)+.55*noise(p*vec2(5.,17.)-t)+.24*noise(p*vec2(12.,34.)+t);
  float f=noise(vec2(p.x*.53,p.y*1.3)+n*.33+t*.31);
  vec2 uv=vec2(.5+.47*sin(p.x*.054)+(n-.78)*.014,.915-.054*f+.086*(n-.78)+.02*sin(.5*p.y));
  vec3 reflected=texture2D(reflection,uv).rgb;
  vec3 col=tint*(.52+.52*f)+reflected*(.18+f*.37)+vec3(.26,.24,.19)*smoothstep(1.26,1.51,n);
  if(railReflection>.0){
   vec4 mirror=railSample(vec3(p.x,0.,p.y),vec2((n-.82)*.015,(f-.5)*.036),1.45);
   float grazing=1.-clamp(normalize(cameraPosition-wp).y,.0,1.);
   col=mix(col,mirror.rgb*vec3(.66,.81,.86),mirror.a*(.27+.56*grazing*grazing));
  }
  col=mix(col,horizon,smoothstep(16.,69.,length(p))*.92);
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
 }`})
const districtCache=[]
const hazeColors=[0xe0b98d,0xffd5a2,0xd6dbbc,0xd1a385,0x4b7993,0xea9373,0xbd8656]
// Weather the small batched structures using paving as a linear detail map.
// World-space coordinates keep wear continuous across separate mesh pieces.
function weatheredBatch(group){
 batch(group)
 const material=districtCache[roomStyle].ironwork
 for(const mesh of group.children)if(mesh.castShadow)mesh.material=material
 return group
}
function districtMaterials(key){
 if(districtCache[key])return districtCache[key]
 const tex=plates[pages[key]],town=key===0
 const wallMap=tex.clone(),floorMap=tex.clone()
 // Project only paving on the pier. The original top strip is mapped onto
 // standing facades; patch the painted tram where the real one now stands.
 if(town){
  const image=tex.image,c=document.createElement('canvas')
  c.width=image.width;c.height=image.height
  const g=c.getContext('2d');g.drawImage(image,0,0)
  g.save();g.scale(-1,1)
  g.drawImage(image,518,199,258,143,-1032,199,258,143)
  g.drawImage(image,1272,199,258,143,-1281,199,258,143)
  g.restore();wallMap.source=new T.TextureSource(c)
 }
 wallMap.offset.set(.067,.737);wallMap.repeat.set(.866,.262);wallMap.needsUpdate=true
 floorMap.offset.set(.119,.047);floorMap.repeat.set(.762,.627);floorMap.needsUpdate=true
 const floor=new T.MeshStandardMaterial({map:floorMap,color:0xb3b6bc,roughness:.56,metalness:.115,
  emissiveMap:floorMap,emissive:0xffffff,emissiveIntensity:.12,bumpMap:floorMap,bumpScale:.024})
 floor.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,mirrorUniforms)
  shader.vertexShader='varying vec3 pierPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   pierPoint=(modelMatrix*vec4(position,1.)).xyz;`)
  shader.fragmentShader=mirrorCode+'\nvarying vec3 pierPoint;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   vec2 stoneUV=abs(fract(vMapUv*4.1)*2.-1.)*vec2(.62,.45)+vec2(.18,.15);
   float erosion=texture2D(map,stoneUV).r;
   float wet=smoothstep(.016,.19,diffuseColor.r*.6+erosion*.49);
   roughnessFactor=mix(.68,.29,wet);
   diffuseColor.rgb*=.86+.43*sqrt(erosion);`)
   .replace('#include <opaque_fragment>',`
    if(railReflection>.0){
     float graz=1.-clamp(normalize(cameraPosition-pierPoint).y,.0,1.);
     vec4 reflected=railSample(pierPoint,(vec2(erosion,diffuseColor.r)-.135)*vec2(.008,.016),2.16-wet);
     float amount=(.052+.115*wet+.185*graz*graz)*reflected.a;
     outgoingLight=mix(outgoingLight,reflected.rgb*vec3(.86,.96,1.),amount);
    }
    #include <opaque_fragment>`)
 }
 const wall=new T.MeshBasicMaterial({map:wallMap,color:0xeaddca,toneMapped:false,transparent:true,depthWrite:false})
 wall.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   float u=(vMapUv.x-.067)/.866,v=(vMapUv.y-.737)/.262;
   float blend=smoothstep(0.,.11,min(u,1.-u))*(1.-smoothstep(.81,1.,v));
   diffuseColor.a*=blend;`)
 }
 wall.customProgramCacheKey=()=>'station-matte-2'
 const ironwork=std.clone()
 ironwork.onBeforeCompile=s=>{
  s.uniforms.wear={value:tex}
  s.vertexShader='varying vec3 yardCoord;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   yardCoord=(modelMatrix*vec4(position,1.)).xyz;`)
  s.fragmentShader='varying vec3 yardCoord;uniform sampler2D wear;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 marker=fract(vec2(yardCoord.x+yardCoord.z*.81,yardCoord.y+.19*yardCoord.z)*.181);
   vec3 crust=texture2D(wear,vec2(.19,.11)+marker*vec2(.62,.43)).rgb;
   diffuseColor.rgb*=clamp(.41+3.7*crust,.47,1.53)*smoothstep(-.61,.27,yardCoord.y);`)
 }
 return districtCache[key]={floor,wall,ironwork}
}
function buildPier(style,id){
 const {size:unit,cx,cz}=levelMetrics||{size:2.45,cx:5,cz:4}
 const {floor,wall}=districtMaterials(style),city=!style
 const vertices=[],uv=[],indices=[],edges=grp(terrain)
 const edgeColor=[0x605041,0x705f47,0x6c7468,0x554339,0x253b46,0x674b40,0x49372e][style]
 const px=city?15.5:unit*5.5,pz=city?12.37:unit*4.5
 function slab(x,z,w,d){
  const i=vertices.length/3
  for(const [a,b] of [[x,z],[x,z+d],[x+w,z+d],[x+w,z]]){
   vertices.push(a,0,b);uv.push(.5+(levelMetrics?x%px+(a-x):a)/(2*px),.5-(levelMetrics?z%pz+(b-z):b)/(2*pz))
  }
  indices.push(i,i+1,i+2,i,i+2,i+3)
 }
 if(city)slab(-px,-pz,px*2,pz*2)
 else for(let row=0;row<tiles.length;row++)for(let col=0;col<tiles[row].length;col++){
  if(tiles[row][col]!=='#')continue
  const x=(col-cx)*unit,z=(row-cz)*unit,d=unit*.5
  slab(x-d,z-d,unit,unit)
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   if(cell(x+dx*unit,z+dz*unit))continue
   const a=x+d*dx,b=z+d*dz
   box(edges,edgeColor,a,-.51,b,dx?.21:unit,1.03,dz?.21:unit)
   box(edges,0x897969,a,.057,b,dx?.17:unit-.018,.118,dz?.17:unit-.018)
   box(edges,0xa78350,a-dx*.195,.009,b-dz*.195,dx?.041:unit-.04,.011,dz?.041:unit-.04)
   if((row*2+col+id)%3===0){
    box(edges,metal,a,.104,b,dx?.22:.55,.04,dz?.22:.55)
    box(edges,0xffd294,a,.132,b,dx?.075:.34,.018,dz?.075:.34,false)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(indices);g.computeVertexNormals()
 const top=mesh(terrain,g,floor,0,0,0,1,1,1,false);top.receiveShadow=true;top.userData.baked=true
 const sea=mesh(terrain,tilePlane,pool,0,-.38,0,levelMetrics?860:196,levelMetrics?860:196,1,false);sea.rotation.x=-PI/2
 mirrorSurface.hide.push(top,sea)
 if(levelMetrics){weatheredBatch(edges);atlasDress();return}
 if(city){
  for(let z of [-9.15,-7.38]){
   box(edges,0x231b19,0,.012,z,30,.02,.22)
   box(edges,0x98836a,0,.031,z,30,.038,.068)
  }
  for(let x=-14.75;x<15;x+=.5)box(edges,0xe4b773,x,.009,-6.38,.36,.01,.065)
 }else{
  // Brass wayfinding pips indicate the two possible departure lanes, with
  // transverse marks at the room entrances. They follow the walkable grid.
  for(const x of [-unit*2,unit*2])for(let j=-4;j<=4;j++){
   const z=j*unit
   if(!cell(x,z)||!cell(x,z+.22)||!cell(x,z-.22))continue
   for(const side of [-1,1]){
    const u=x+side*.142
    box(edges,0xc89e57,u,.009,z,.32,.009,.038).rotation.y=-side*.48
   }
   box(edges,0xffda95,x,.014,z-.1,.058,.007,.058,false).rotation.y=PI/4
  }
  if(id<13)buildLandmark(style,id)
 }
 weatheredBatch(edges)
 buildDistrict(style,id,wall)
}
function buildLandmark(style,id){
 // Keep scene dressing inside flooded, non-walkable tiles: save, collision,
 // and AI navigation all use exactly the same layout as the rendered pier.
 const candidates=[]
 for(let z=-2;z<=2;z++)for(let x=-3;x<=3;x++){
  const px=x*unit,pz=z*unit
  if(cell(px,pz))continue
  const n=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>cell(px+a*unit,pz+b*unit)).length
  if(n>=2)candidates.push({x:px,z:pz,score:n-.07*Math.abs(x)-.23*z})
 }
 candidates.sort((a,b)=>b.score-a.score)
 for(const [i,p] of candidates.slice(0,2).entries()){
  if(i&&Math.hypot(p.x-candidates[0].x,p.z-candidates[0].z)<5)continue
  const q=grp(terrain,p.x,0,p.z),color=[0,0x617872,0x5b7559,0x9e5534,0x284755,0x903b2f,0x605034][style]
  const outline=0x253337,hot=style===4?0x83e3ff:0xffdb88
  const h=(id%3===2?2.21:1.67)+i*.23
  cyl(q,outline,0,-.32,0,.94,1.05,12)
  for(let y of [.11,.22])cyl(q,brass,0,y,0,.87,.068,12)
  cyl(q,color,0,h*.5,0,.65,h,12,.93)
  for(let y of [.38,h-.23,h+.04])cyl(q,outline,0,y,0,.741,.118,12)
  for(let n=0;n<8;n++){
   const a=n*PI/4,side=grp(q,.66*sin(a),0,.66*cos(a))
   side.rotation.y=a
   box(side,brass,0,h*.5,0,.042,h-.53,.066)
   if(n%2)continue
   box(side,outline,0,h-.53,.034,.46,.36,.079)
   for(let x of [-.105,0,.105])box(side,hot,x,h-.53,.08,.043,.194,.015,false)
  }
  cyl(q,brass,0,h+.21,0,.71,.31,12,.19)
  cyl(q,outline,0,h+.51,0,.109,.49,9)
  ball(q,hot,0,h+.81,0,.12,.21,.12,false)
  if(style===5||id%3===2){
   for(let j of [0,1])ring(q,brass,0,h+1,0,.49,.055,true).rotation.y=j*PI/2
  }
  for(let s of [-1,1]){
   bar(q,outline,[s*.53,h*.56,0],[s*.92,h*.56,0],.105)
   cyl(q,outline,s*.92,h*.25-.19,0,.107,h*.62+.44,10)
  }
  weatheredBatch(q);registerOccluder(q)
  glow(terrain,p.x,h+.83,p.z,1.64)
 }
}
const skyMaterial=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{
 banks:{value:0},zenith:{value:C(0x367595)},mist:{value:C(0xf0cc9e)},high:{value:C(0xffebcd)}
},vertexShader:`
 varying vec3 sight;
 void main(){sight=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
`,fragmentShader:`
 varying vec3 sight;uniform vec3 zenith,mist,high;uniform float banks;
 float hash(vec2 p){return fract(sin(dot(p,vec2(17.517,43.229)))*31853.14);}
 float cloud(vec2 uv){
  vec2 p=floor(uv),f=fract(uv);f=f*f*(3.-2.*f);
  return mix(mix(hash(p),hash(p+vec2(1,0)),f.x),mix(hash(p+vec2(0,1)),hash(p+vec2(1,1)),f.x),f.y);
 }
 void main(){
  vec3 v=normalize(sight);float h=max(0.,v.y),glow=max(0.,dot(v,normalize(vec3(-.49,.22,-.87))));
  vec2 u=v.xz/(h+.11);
  vec3 col=mix(mist,zenith,smoothstep(0.,.68,h));
  float cover=cloud(u*1.6)*.53+cloud(u*3.9)*.25+cloud(u*8.)*.16+cloud(u*22.)*.06;
  col=mix(col,high,.31*smoothstep(.37,.76,cover)*smoothstep(.01,.28,h));
  col+=high*(pow(glow,16.)*.32+pow(glow,220.)*.46+smoothstep(.9995,.99981,glow));
  if(banks>.5 && v.y<.27){
   vec2 shore=normalize(v.xz+vec2(.00001));
   for(int k=0;k<3;k++){
    float j=float(k);vec2 s=shore*(4.+j*2.)+j*13.12;
    float ridge=.025+.1*cloud(s)+.045*cloud(s*2.62)+.019*cloud(s*8.14)+.008*cloud(s*25.12)+.004*cloud(s*68.);
    ridge*=1.23-.36*j;
    float trees=(cloud(s*93.)-.32)*.014+cloud(s*250.)*.005;
    float a=(1.-smoothstep(ridge+trees-.0015,ridge+trees+.001,v.y));
    vec3 hue=mix(zenith*vec3(.38,.53,.59),mist,.59-.16*j+.15*cloud(s*3.1));
    hue=mix(hue,mist,.78*exp(-max(v.y,0.)*39.));
    col=mix(col,hue,a*(.76+.12*j));
   }
  }
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
 }`})
const sky=mesh(scene,new T.SphereGeometry(103,40,22),skyMaterial,0,0,0,1,1,1,false)
sky.renderOrder=-100
function buildDistrict(style,id,wall){
 const city=!style,marsh=style===1,storm=style===5,night=style===4||style===6
 const iron=night?0x283744:0x3e4747,copper=night?0x925d35:0x91643a,light=night?0xffb15a:0xffdc91
 const accents=[0xb73925,0xe4ad4b,0x497b5f,0xc86b3d,0x347485,0xad3720,0xbd8345]
 const sign=accents[style],dark=0x253337
 const uniforms=skyMaterial.uniforms
 uniforms.banks.value=marsh||storm?1:0
 uniforms.mist.value.set(hazeColors[style])
 uniforms.zenith.value.set([0x416680,0x618fa4,0x7ca9b3,0x524f50,0x112337,0x542e42,0x432639][style])
 uniforms.high.value.set(night?0xecbd84:0xffefd4)
 const distance=grp(terrain),masonry=grp(terrain)
 const rngSeed=seed
 // Hillside roofs, banks of lit windows and chimneys, below the cloud layer.
 if(!marsh&&!storm)for(let i=0;i<52;i++){
  const a=TAU*i/52,r=34+12*rnd(),h=(marsh?1.5:3)+rnd()*(marsh?4:11)
  const roof=grp(distance,sin(a)*r,-2,cos(a)*r);roof.rotation.y=a
  const w=3+rnd()*4.1
  box(roof,iron,0,h/2,0,w,h,5)
  box(roof,dark,0,h,0,w+.24,.25,5.22)
  if(i%4===0){
   cyl(roof,iron,0,h+.4,0,w*.44,1.23,12)
   cyl(roof,dark,0,h+2,0,w*.45,2.6,12,.1)
   cyl(roof,copper,0,h+3.75,0,.05,2.1,6)
  }else if(i%2){
   cyl(roof,iron,0,h+1.7,0,.48,4.2,9,.65)
   cyl(roof,copper,0,h+3.84,0,.41,.26,9)
  }
  for(let x=-1;x<=1;x++)for(let j=0;j<3;j++)if(rnd()>.4&&h>2+1.7*j)
   box(roof,light,x*w*.24,h-1.22-1.7*j,-2.51,.39,.71,.12,false)
 }
 if(distance.children.length)batch(distance);distance.children.forEach(o=>{o.castShadow=false;o.receiveShadow=false})
 // Four separate stage walls; the southern broken arc leaves the water open.
 const back=city?12.34:marsh?30:storm?23:18
 if(!marsh&&!storm)for(const s of [-1,1]){
  const panel=mesh(terrain,tilePlane,wall,0,city?2.94:3.1,s*back,city?32:41,city?6.1:7.3,1,false)
  panel.rotation.y=s===1?PI:0
  if(s===1)registerOccluder(panel)
 }
 if(!city&&!marsh&&!storm){
  for(let s of [-1,1]){
   let wing=mesh(terrain,tilePlane,wall,s*(marsh?32:24),2.74,0,marsh?63:47,6.7,1,false)
   wing.rotation.y=-s*PI/2
  }
 }
 if(city){
  // Clock concourse: raised glazed fanlight, cast-iron ribs and a row of
  // lamps. Do not bake overhead roofs and near columns into a single occluder.
  const canopy=grp(terrain,0,0,-11.92)
  for(let x=-15;x<=15;x+=3){
   const top=5.93+Math.sqrt(Math.max(0,1-(x/15)**2))*2.65
   if(x!==0)bar(canopy,iron,[x,4.2,0],[x,top,0],.097)
   bar(canopy,iron,[x,5.74,.2],[x,5.74,2.14],.076)
   if(x%6===0&&x!==0){
    cyl(canopy,iron,x,2.7,.72,.156,5.4,10,.78)
    for(let y of [.26,.68,3.79,4.95])cyl(canopy,copper,x,y,.72,.218,.135,10)
   }
   if(x>-15){
    let y1=5.93+Math.sqrt(Math.max(0,1-((x-3)/15)**2))*2.65
    for(const y of [0,-.18])bar(canopy,copper,[x-3,y1+y,0],[x,top+y,0],.078)
    bar(canopy,iron,[x-3,y1,0],[x,5.96,0],.037)
    bar(canopy,iron,[x-3,5.96,0],[x,top,0],.037)
    ball(canopy,light,x-1.5,4.78,1.24,.125,.18,.125,false)
    glow(terrain,x-1.5,4.78,-10.66,1.81)
   }
  }
  for(let y of [3.35,5.63,5.92])box(canopy,iron,0,y,.08,31,.153,.48)
  for(let d of [0,.21])box(canopy,copper,0,5.71+d,2.12,31,.072,.08)
  weatheredBatch(canopy);registerOccluder(canopy)
 }else{
  // Outer signal gantries frame each branch. Their silhouettes distinguish
  // glasshouses, machine quays, flooded districts and the radio relay.
  for(let s of [-1,1]){
   const x=s*(marsh?9.1:10.2),z=-(marsh?15.3:13.7)
   const island=grp(terrain,x,0,z)
   box(island,iron,0,-.46,0,7.1,1.05,4.5)
   box(island,copper,0,-.025,0,7.18,.084,4.56)
   for(let i=-3;i<=3;i++){
    cyl(island,dark,i,-.11,2.27,.136,1.2,9)
    cyl(island,copper,i,.28,2.27,.144,.117,9)
   }
   for(let j=0;j<13;j++){
    const u=rnd()*8-4,v=rnd()*.92+.26
    ball(island,j%2?0x4d5143:0x625e4b,u,-.46,2.53+rnd()*.7,v,.34+rnd()*.32,v*.73)
   }
   prop(terrain,'arcade',x,z,marsh?4.85:5.5,s*.12)
   for(let offset of [-2.85,2.85]){
    cyl(island,iron,offset,2.69,.77,.123,5.45,9)
    cyl(island,copper,offset,5.51,.77,.21,.22,9)
    box(island,sign,offset,4.42,.9,.56,1.6,.04)
    for(let y of [3.77,5.09])box(island,ivory,offset,y,.929,.56,.048,.012)
    for(let j=0;j<3;j++)box(island,ivory,offset,4.14+j*.21,.93,.124,.124,.014).rotation.z=PI/4
    glow(terrain,x+offset,3.2,z+.98,1.7)
   }
   if(storm||style===3){
    const height=storm?14:9
    for(let u of [-1,1])bar(island,iron,[u*1.43,0,0],[u*.17,height,0],.12)
    for(let j=4;j<height;j++)bar(island,copper,[(-1)**j*(1.55-j/height),j,0],[(-1)**(j+1)*(1.55-(j+1)/height),j+1,0],.048)
    ball(island,0xff6034,0,height,0,.14,.17,.14,false)
   }
   weatheredBatch(island);registerOccluder(island)
  }
  if(marsh||storm)viaduct(style)
  if(night||style===3){
   let dial=grp(terrain,0,4.59,-14.6)
   for(let r of [2.64,3.05,3.17])ring(dial,copper,0,0,0,r,.018,true)
   for(let j=0;j<48;j++){
    const a=j*TAU/48
    box(dial,j%4?copper:light,2.81*sin(a),2.81*cos(a),.062,.045,j%4?.18:.47,.085,!!(j%4)).rotation.z=-a
   }
   bar(dial,copper,[0,0,0],[-1.56,1.81,0],.073);bar(dial,copper,[0,0,0],[1.63,.45,0],.098)
   ball(dial,light,0,0,0,.2,.2,.2,false)
   batch(dial);glow(terrain,0,4.59,-14.31,5)
  }
 }
 // Suspended tram lines and pennants are a depth cue when the camera turns.
 for(let s of [-1,1]){
  let x=s*(city?13.66:14.56),z=-13
  for(let j=0;j<=24;j++,z++){
   let y=6.21+.012*z*z
   bar(masonry,iron,[x,y,z],[x,6.21+.012*(z+1)**2,z+1],.019)
   if(j%2===0)box(masonry,j%6?sign:ivory,x,y-.28,z,.038,.55,.35)
   if(j%6===0){
    cyl(masonry,iron,x,2.45,z,.109,6.1,8,.77)
    cyl(masonry,iron,x,(y+5.45)/2,z,.081,y-5.42,8)
    ball(masonry,light,x,5.54,z,.14,.22,.14,false)
    glow(terrain,x,5.52,z,1.79)
   }
  }
 }
 weatheredBatch(masonry)
 if(marsh||style===2)reedBanks(style)
 seed=rngSeed
}
let crossTrain=null
function viaduct(style){
 const g=grp(terrain,0,0,-22.5)
 g.rotation.y=style===1?.12:-.16
 const c=0x344043,rails=0x655246
 for(let i=-4;i<=4;i++){
  const x=i*6
  box(g,c,x,1.17,0,.94,4.79,1.47)
  box(g,0x433c34,x,.16,0,1.32,1.75,1.91)
  for(const y of [.04,.76,1.06,3.32])box(g,0x282929,x,y,0,y>1.2?1.21:1.47,.107,2.02)
  for(const z of [-.79,.79])for(let j=0;j<4;j++)box(g,0x282d2a,x,1.43+j*.462,z,.99,.041,.062)
  box(g,rails,x,3.65,0,1.23,.36,1.98)
  cyl(g,c,x,5.15,0,.061,2.5,7)
  for(let s of [-1,1])bar(g,c,[x,.96,s*.61],[x+s*2.38,3.67,s*.61],.12)
  if(i===4)continue
  box(g,c,x+3,3.84,0,6,.36,1.92)
  for(let y of [4.07,4.68])box(g,rails,x+3,y,.86,6,.073,.067)
  for(let j=0;j<6;j++)box(g,c,x+j,4.39,.86,.057,.61,.071)
  bar(g,c,[x,6.32,0],[x+3,6.12,0],.019)
  bar(g,c,[x+3,6.12,0],[x+6,6.32,0],.019)
  for(let j=0;j<10;j++){
   const a=j*PI/10,b=(j+1)*PI/10
   bar(g,c,[x+3-2.74*cos(a),1.27+2.25*sin(a),.76],[x+3-2.74*cos(b),1.27+2.25*sin(b),.76],.127)
  }
 }
 weatheredBatch(g)
 g.children.forEach(o=>o.castShadow=false)
 const a=g.rotation.y
 const train=prop(terrain,'tram',-3.8*cos(a),-22.5+3.8*sin(a),2.08,PI/2+a,4.05)
 crossTrain={train,a,start:t}
 for(let s of [-1,1]){
  const p=grp(terrain,s*13.67,0,-5)
  for(let j=-6;j<=9;j++){
   box(p,0x483932,0,-.18,j,1.1,.17,.93)
   if(j%2)for(const k of [-.43,.43])cyl(p,0x463b32,k,-.11,j,.095,1.35,7)
  }
  weatheredBatch(p)
 }
}
const reedsMaterial=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false})
reedsMaterial.onBeforeCompile=shader=>{
 shader.uniforms.railTime=pool.uniforms.time
 shader.vertexShader='uniform float railTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   float bent=max(0.,position.y+.29);
   transformed.x+=bent*bent*(.078+.083*sin(railTime*1.9+position.z*.76+position.x*.65));
   transformed.z+=bent*.043*cos(railTime+position.x*1.3);`)
}
function reedBanks(style){
 const positions=[],colors=[],indices=[]
 const green=style===2,root=C(green?0x152517:0x32251a)
 const tips=(green?[0x69824a,0xabb265,0x858e57,0xc6bd87]:[0xc99e58,0xd09744,0x927039,0xe6be79]).map(C)
 function blade(x,z,y,h,a,r,b,shade){
  const k=positions.length/3,dx=sin(a),dz=cos(a),w=r*cos(a),d=-r*sin(a)
  for(const u of [0,.55,1]){
   const leaf=root.clone().lerp(shade,u===0?.02:u===1?1:.58)
   const xx=x+dx*b*u*u,zz=z+dz*b*u*u
   for(let s of [-1,1]){
    const m=s*(1-u*.94)
    positions.push(xx+w*m,y+h*u,zz+d*m);colors.push(leaf.r,leaf.g,leaf.b)
   }
  }
  indices.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4,k+3,k+5,k+4)
 }
 const flower=C(green?0xd4dfaa:0xffe0a5)
 function tuft(x,z,n,height){
  for(let i=0;i<n;i++){
   const xx=x+(rnd()-.5)*1.28,zz=z+(rnd()-.5)*.98,h=height*(.59+rnd()*.59),a=rnd()*TAU
   const tip=tips[Math.floor(rnd()*4)],b=(rnd()-.34)*.54
   blade(xx,zz,-.42,h,a,.011+rnd()*.025,b,tip)
   blade(xx,zz,-.42,h*(.5+rnd()*.39),a+2.3,.021+rnd()*.024,b-.24,tip)
   if(i%5===0){
    const m=xx+sin(a)*b,n=zz+cos(a)*b
    blade(m,n,h-.48,h*.22,a,.026,.09,flower)
    blade(m,n,h-.48,h*.22,a+1.47,.023,.055,flower)
   }
  }
 }
 for(let j=-5;j<=5;j++)for(let i=-4;i<=4;i++){
  const x=j*unit,z=i*unit
  if(!cell(x,z))continue
  for(let [u,v] of [[0,-1],[0,1],[-1,0],[1,0]]){
   if(cell(x+u*unit,z+v*unit)||rnd()>.8)continue
   const out=unit*.5+.65
   for(let t of [-.63,.46])tuft(x+u*out+v*t,z+v*out+u*t,32,.78+rnd()*.58)
  }
 }
 for(let i=0;i<78;i++){
  const a=rnd()*TAU,r=17.8+rnd()*3.1
  tuft(r*sin(a),r*.87*cos(a),38,1.26+rnd()*.95)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices)
 const grass=mesh(terrain,g,reedsMaterial,0,0,0,1,1,1,false);grass.userData.baked=true
}
function build(style,id,variant=0,custom=null){
 levelMetrics=custom
 sun.position.set(-17,26,-19);sun.target.position.set(0,0,0)
 mirrorSurface.hide.length=0;mirrorSurface.at=-Infinity
 viewRig.obstacles.length=0;viewRig.yaw=0;viewRig.stride=null;viewRig.travel=null;viewRig.lift=viewRig.swing9=viewRig.push9=0;viewRig.lock=null;viewRig.lookUntil=0;crossTrain=null
 clearGroup(terrain);terrain=grp(scene);seed=717+id+style*41+variant*625;roomStyle=style;solid=[]
 tiles=custom?.rows||layouts[id].map(row=>variant?row.split('').reverse().join(''):row)
 const key=style,night=key===4||key===6
 scene.background=C(hazeColors[key]);scene.fog=new T.Fog(hazeColors[key],20,66)
 hemi.intensity=night?1.16:1.62;sun.intensity=night?2.28:3.45;rim.intensity=night?1.28:1.51
 hemi.color.set(night?0xc1daff:0xd7ebff);hemi.groundColor.set(night?0x7e6987:0x8b7a6e)
 sun.color.set(night?0x97caff:0xffdcac);rim.color.set(night?0xffc484:0xddeaff)
 grazelight.color.set(night?0x73d3ff:0xffb571);grazelight.intensity=night?11:style?5:13.5
 grazelight.position.set(style?-.27:1.21,style?3.81:2.63,style?-4.91:-6.42)
 pool.uniforms.reflection.value=plates[pages[key]];pool.uniforms.tint.value.set(night?0x082333:0x19323a)
 pool.uniforms.horizon.value.copy(scene.background)
 buildPier(style,id)
 function planter(x,z,h=1.57,r=.72){
  prop(terrain,'plinth',x,z,h,rnd()*TAU);contact(terrain,x,z,h*1.23);solid.push({x,z,r})
 }
 function lantern(x,z,h){
  prop(terrain,'column',x,z,h);glow(terrain,x,h*.872,z,1.92);contact(terrain,x,z,.9)
  solid.push({x,z,r:.21})
 }
 if(custom){instanceDetails();return}
 if(style===0){
  const coach=prop(terrain,'tram',.18,-8.28,3.61,PI/2)
  coach.scale.z*=1.02
  contact(terrain,.18,-8.28,12,3.5)
  for(let s of [-1,1]){
   for(let j=0;j<4;j++)prop(terrain,'arcade',s*14.9,-8.97+j*6.1,5.35,-s*PI/2,-.25)
   for(let z of [-4.9,4.12])lantern(s*8.65,z,3.18)
   for(let z of [-2.86,2.32,6.44])planter(s*10.14,z,1.86)
   for(let x of [3.83,5.55,7.27])planter(s*x,7.47,1.67)
   prop(terrain,'post',s*8.16,-.91,3.32,-s*.48);contact(terrain,s*8.16,-.91,3.4);solid.push({x:s*8.16,z:-.91,r:1.03})
   glow(terrain,s*8.16,1.72,.01,1.08)
   for(let j=0;j<2;j++)prop(terrain,'cache',s*(5.7+j*.87),-6.71,.7+j*.19,s*.37)
  }
  for(let i=-3;i<=3;i++)glow(terrain,i*1.21,1.83,-7.04,.67)
 }else{
  for(let i=-4;i<=4;i++)for(let j=-5;j<=5;j++){
   let x=j*unit,z=i*unit
   if(!cell(x,z))continue
   for(let [dx,dz] of [[1,0],[-1,0],[0,-1],[0,1]])if(!cell(x+dx*unit,z+dz*unit)){
    let xx=x+dx*unit*.5,zz=z+dz*unit*.5
    if((i*3+j+id)%7===0&&Math.abs(xx)>3.1&&solid.every(o=>Math.hypot(o.x-xx,o.z-zz)>2.1))lantern(xx,zz,2.41)
   }
  }
  if(id<13)for(let [x,z] of [[-4.9,-2.45],[4.9,2.45],[-7.35,4.9],[7.35,-4.9],[0,0],[-4.9,2.45],[4.9,-2.45]]){
   if(variant)x=-x
   if(valid(x,z,1.22)&&rnd()>.35&&(x||style%2===0&&id!==12)
     &&(cell(x-unit,z)&&cell(x+unit,z)||cell(x,z-unit)&&cell(x,z+unit))
     &&solid.every(o=>Math.hypot(o.x-x,o.z-z)>3.05)){
    if(key===1||key===2||rnd()<.43)planter(x,z,1.46+rnd()*.49,.75)
    else{prop(terrain,'cache',x,z,1.08,rnd()*3);contact(terrain,x,z,2);solid.push({x,z,r:.74});lantern(x+.45,z-.24,2.5)}
   }
  }
 }
 instanceDetails()
 if(!petals){
  let pts=new T.BufferGeometry,ar=[];for(let i=0;i<360;i++)ar.push(rand(-19,19),rand(0,10),rand(-16,16))
  pts.setAttribute('position',new T.Float32BufferAttribute(ar,3));petals=new T.Points(pts,new T.PointsMaterial({size:.052,map:amberGlow,color:0xffdb91,transparent:true,opacity:.9,depthWrite:false,blending:T.AdditiveBlending}));scene.add(petals)
 }
 mirrorSurface.hide.push(petals)
}
function drone(type,shade){
 const root=grp(scene),p=grp(root);root.scale.setScalar([.94,.95,1.27,1.85][type])
 let model=prop(p,['owl','manta','warden','crown'][type],0,0,[1.12,.88,1.66,1.57][type],0,[.32,.5,-.08,.18][type])
 model.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.color.lerp(C(shade),.21);o.material.emissive.set(shade);o.material.emissiveIntensity=.055;o.userData.owned=true}})
 glow(p,0,1.03,.31,.77);contact(root,0,0,1.62,.99)
 return root
}
const viewRig={third:false,yaw:0,pitch:.242,distance:6.85,zoom:1,obstacles:[],faded:0,lastTick:0,lookUntil:0,lock:null}
viewRig.follow=true
try{viewRig.follow=localStorage.getItem('sunrail.follow')!=='off'}catch{}
const viewCanvas=renderer.domElement
let lensDrag=null
function viewInput(v){
 if(!viewRig.third)return v
 const x=v.x,z=v.z,a=viewRig.yaw
 return v.set(x*cos(a)+z*sin(a),0,z*cos(a)-x*sin(a))
}
// Keep one world-space travel bearing for a held input. Re-evaluating A/D against
// the moving follow camera every frame would turn a straight traverse into circles.
function travelInput(local){
 const r=viewRig
 if(!r.third||!local.lengthSq()||!r.follow||r.lock||lensDrag){
  r.stride=null;r.travel=null;return viewInput(local)
 }
 const code=local.x*4+local.z
 if(!r.stride||r.stride.code!==code)r.stride={code,heading:viewInput(local.clone())}
 return local.copy(r.stride.heading)
}
function followSwitch(){
 viewRig.follow=!viewRig.follow;viewRig.stride=null;viewRig.travel=null
 try{localStorage.setItem('sunrail.follow',viewRig.follow?'on':'off')}catch{}
 if(panel==='pause')pause()
 else toast(viewRig.follow?'移动时镜头跟随':'自由镜头')
}
function toggleView(){
 viewRig.stride=null;viewRig.travel=null
 viewRig.third=!viewRig.third
 camera=viewRig.third?shoulder:overhead
 ViewLock.sync(true)
 resize()
 if(typeof Coach!=='undefined'&&Coach.active()){if(!Coach.active().setting)Coach.event('view',viewRig.third)}
 else toast(viewRig.third?'3D 第三人称　·　移鼠环视 / 按住 Alt 显示鼠标':'2D 俯视　·　滚轮缩放 / G 返回 3D')
}
const lensDelta={x:0,y:0}
function resetLens(){lensDelta.x=lensDelta.y=0;lensDrag=null}
viewCanvas.addEventListener('pointerdown',e=>{
 if(panel||!player||ViewLock.free())return
 if(e.button===1&&run){
  e.preventDefault()
  if(!controls.manual)tune('manual');else cycleLock()
 }else if(e.pointerType==='touch')lensDrag={id:e.pointerId,x:e.clientX,y:e.clientY}
})
viewCanvas.addEventListener('lostpointercapture',()=>lensDrag=null)
viewCanvas.addEventListener('pointerup',()=>lensDrag=null)
viewCanvas.addEventListener('pointermove',e=>{
 if(panel||!player||!viewRig.third)return
 if(e.pointerType==='touch'){
  if(lensDrag?.id!==e.pointerId)return
  orbitView(e.clientX-lensDrag.x,e.clientY-lensDrag.y);lensDrag.x=e.clientX;lensDrag.y=e.clientY
 }else if(!ViewLock.locked()&&!ViewLock.free())orbitView(e.movementX,e.movementY)
})
function orbitView(dx,dy){
 if(panel||!viewRig.third||!Number.isFinite(dx+dy)||(!dx&&!dy))return
 if(dx&&typeof Coach!=='undefined')Coach.orbit()
 viewRig.lookUntil=t+1.8;viewRig.stride=null;viewRig.travel=null
 lensDelta.x-=clamp(dx,-280,280)*.00126;lensDelta.y+=clamp(dy,-240,240)*.000855
}
function easeLook(dt){
 const f=1-Math.exp(-dt*16)
 if(Math.abs(lensDelta.x)+Math.abs(lensDelta.y)<.00008){lensDelta.x=lensDelta.y=0;return}
 viewRig.yaw=(viewRig.yaw+lensDelta.x*f)%TAU
 viewRig.pitch=clamp(viewRig.pitch+lensDelta.y*f,.035,1.02)
 lensDelta.x*=1-f;lensDelta.y*=1-f
 viewRig.stride=null
}
viewCanvas.addEventListener('wheel',e=>{
 if(panel||!player||ViewLock.free())return
 e.preventDefault()
 const step=Math.sign(e.deltaY)
 if(viewRig.third)viewRig.distance=clamp(viewRig.distance+step*.44,2.35,10)
 else viewRig.zoom=clamp(viewRig.zoom-step*.07,.85,1.44)
 cameraRig()
},{passive:false})
function viewProject(p,y=0){
 const v=V(p.x,y,p.z).applyMatrix4(camera.matrixWorldInverse)
 if(viewRig.third&&v.z>-.085){
  // Behind the camera the usual perspective divide flips the objective arrow.
  const k=3/Math.max(1,Math.abs(v.x),v.z)
  return [innerWidth*(.5+v.x*k),innerHeight*(1.8+Math.max(v.z,0)*k)]
 }
 v.applyMatrix4(camera.projectionMatrix)
 return [(1+v.x)*innerWidth*.5,(1-v.y)*innerHeight*.5]
}
function viewRing(p,r,color,progress=0,dashed=false){
 // Project the actual disc, including near-plane clipping. In a low camera a
 // circle's apparent centre is not the projection of its world-space centre.
 function outline(radius){
  const vertices=[]
  let last
  for(let i=0;i<=40;i++){
   const a=i*TAU/40,v=V(p.x+cos(a)*radius,.073,p.z+sin(a)*radius).applyMatrix4(camera.matrixWorldInverse)
   if(last&&(last.z<-.1)!==(v.z<-.1))vertices.push(last.clone().lerp(v,(-.1-last.z)/(v.z-last.z)))
   if(i&&v.z<-.1)vertices.push(v.clone())
   last=v
  }
  return vertices.map(v=>{v.applyMatrix4(camera.projectionMatrix);return [(1+v.x)*innerWidth*.5,(1-v.y)*innerHeight*.5].map(n=>n.toFixed(1)).join(',')}).join(' ')
 }
 const edge=outline(r)
 if(!edge)return ''
 const fill=outline(r*clamp(progress,.005,1))
 return '<svg width="100%" height="100%" style="position:absolute;inset:0;overflow:hidden;pointer-events:none" stroke="'+color+'" fill="'+color+'"><polygon points="'+edge+'" stroke-width="2" '+(dashed?'stroke-dasharray="8 6"':'')+' fill-opacity=".085"/><polygon points="'+fill+'" stroke-opacity=".8" fill-opacity=".15"/></svg>'
}
function registerOccluder(o){
 const bounds=new T.Box3().setFromObject(o)
 if(bounds.max.y<.83)return
 bounds.expandByScalar(.14)
 viewRig.obstacles.push({o,bounds,fade:0,materials:[]})
}
const fadeRay=new T.Ray(),fadeHit=V(),fadeDirection=V(),fadeHeights=[.48,1.67]
function fadeOccluders(){
 const eye=camera.position,p=player.position
 viewRig.faded=0
 if(!viewRig.third)camera.getWorldDirection(fadeDirection).negate().multiplyScalar(36)
 for(const obj of viewRig.obstacles){
  let blocked=false
  for(const y of fadeHeights){
   fadeRay.origin.set(p.x,y,p.z)
   if(viewRig.third)fadeDirection.copy(eye).sub(fadeRay.origin)
   const d=fadeDirection.lengthSq()
   fadeRay.direction.copy(fadeDirection).normalize()
   if(fadeRay.intersectBox(obj.bounds,fadeHit)&&fadeHit.distanceToSquared(fadeRay.origin)<d||obj.bounds.containsPoint(fadeRay.origin)){blocked=true;break}
  }
  if(viewRig.third){
   if(blocked)viewRig.faded++
   if(blocked||obj.fade||obj.hidden){
    obj.hidden=blocked;obj.o.visible=!blocked;obj.fade=0
    for(const amount of obj.materials)amount.value=0
   }
   continue
  }
  if(obj.hidden){obj.hidden=false;obj.o.visible=true}
  if(!blocked&&!obj.fade)continue
  if(blocked)viewRig.faded++
  if(!obj.materials.length)obj.o.traverse(node=>{
   if(!node.isMesh)return
   const source=node.material,m=node.material=source.clone()
   node.userData.owned=true
   const amount={value:0}
   m.onBeforeCompile=s=>{
    source.onBeforeCompile(s,renderer)
    s.uniforms.cutaway=amount
    s.fragmentShader='uniform float cutaway;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
     float pattern = fract(52.982 * fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
     if(pattern < cutaway) discard;`)
   }
   m.customProgramCacheKey=()=>'sunrail-cutaway-2:'+source.customProgramCacheKey()
   obj.materials.push(amount)
  })
  obj.fade=blocked?Math.min(.826,obj.fade+.35):Math.max(0,obj.fade-.097)
  for(const amount of obj.materials)amount.value=obj.fade
 }
}
function cameraRig(){
 const a=innerWidth/innerHeight,v=viewRig
 if(levelMetrics){sun.target.position.set(cam.x,0,cam.z);sun.position.set(cam.x-17,26,cam.z-19)}
 const dt=clamp(t-v.lastTick,0,.05);v.lastTick=t
 if(scene.fog){scene.fog.near=v.third?11:38;scene.fog.far=v.third?57:87}
 if(v.third){
  easeLook(dt)
  if(camera.aspect!==a){camera.aspect=a;camera.updateProjectionMatrix()}
  const p=player.position
  const locked=typeof controls!=='undefined'&&controls.manual&&lockOn?.hp>0?lockOn:null
  if(v.lock!==locked){v.lock=locked;v.stride=null;v.travel=null}
  if(locked&&v.follow&&!ViewLock.free()&&v.lookUntil<=t&&!lensDrag){
   const x=p.x-locked.p.x,z=p.z-locked.p.z
   if(x*x+z*z>1.05){
    const delta=Math.atan2(x,z)-v.yaw
    // Locking changes the aim target, not the player's camera speed.
    const turn=Math.atan2(sin(delta),cos(delta))
    v.yaw+=clamp(turn*(1-Math.exp(-dt*.45)),-dt*.245,dt*.245)
   }
  }
  if(!locked&&v.follow&&!ViewLock.free()&&v.travel&&t>=v.lookUntil&&!lensDrag&&dt>0){
   const goal=Math.atan2(-v.travel.x,-v.travel.z),delta=goal-v.yaw
   const turn=Math.atan2(sin(delta),cos(delta))
   v.yaw+=clamp(turn*(1-Math.exp(-dt*.32)),-dt*.245,dt*.245)
  }
  const airborne=typeof party!=='undefined'&&party.length&&[5,16,17,18].includes(party[hero].specialty)&&anim>0
  v.lift=(v.lift||0)+((airborne?1:0)-(v.lift||0))*(1-Math.exp(-dt*(airborne?10:5)))
  if(typeof Blocking9!=='undefined')Blocking9.lens(v,dt)
  const yaw=v.yaw+(v.swing9||0),push=v.push9||0
  const r=Math.max(Math.min(2.85,v.distance),v.distance+v.lift*.43-push*.53),dx=sin(yaw),dz=cos(yaw)
  const tx=p.x+dz*.32,tz=p.z-dx*.32,focusY=clamp(1.25+(r-3.55)*.092,1.13,1.55)+v.lift*.44
  camera.position.set(tx+dx*r*cos(v.pitch)+(Math.random()-.5)*shake,focusY+r*sin(v.pitch)-push*.55+shake*.41,tz+dz*r*cos(v.pitch))
  camera.lookAt(tx+.24*dx*push,focusY-.09*push,tz+.24*dz*push)
 }else{
  const h=Math.min(37/a,clamp(22.5/a,13.4,20))
  Object.assign(camera,{left:-a*h*.5,right:a*h*.5,top:h*.5,bottom:-h*.5,zoom:v.zoom})
  camera.updateProjectionMatrix()
  const x=cam.x*(levelMetrics?1:.77),z=cam.z*(levelMetrics?1:.77)
  camera.position.set(x+(Math.random()-.5)*shake*1.6,21.67,z+27.88)
  camera.lookAt(x,.5,z-.25)
 }
 camera.updateMatrixWorld()
 sky.position.copy(camera.position)
 if(crossTrain){
  const {train,a,start}=crossTrain,x=19.65*sin((t-start)*.093-.194)
  train.position.set(x*cos(a),4.05,-22.5-x*sin(a))
 }
 pool.uniforms.time.value=t
 if(player)fadeOccluders()
}
