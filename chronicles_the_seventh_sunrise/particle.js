"use strict";const railParticles={preview:null,hits:[],batch:null,follow:!0,lastLabel:"",loaded:null};function particleBatch(){const n=new T.BufferGeometry,i=new T.Vector4;for(const[o,r]of[["position",3],["velocityFX",3],["tintFX",4],["styleFX",2]])n.setAttribute(o,new T.BufferAttribute(new Float32Array(4288*r),r).setUsage(T.DynamicDrawUsage));const s=new T.ShaderMaterial({transparent:!0,depthWrite:!1,depthTest:!0,blending:T.AdditiveBlending,toneMapped:!1,uniforms:{viewportHeight:{value:1}},vertexShader:`
   uniform float viewportHeight;
   attribute vec3 velocityFX;
   attribute vec4 tintFX;
   attribute vec2 styleFX;
   varying vec4 tint;
   varying vec4 brush;
   varying float tilt;
   void main(){
    vec4 eye=modelViewMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*eye;
    float px=viewportHeight*.5*projectionMatrix[1][1]/max(.08,gl_Position.w);
    vec3 vel=(modelViewMatrix*vec4(velocityFX,0.)).xyz;
    float d=max(.0001,styleFX.x);
    float kind=styleFX.y;
    float stretch=kind==1.?clamp(length(vel.xy)*.046/d,1.,8.):1.;
    float diameter=kind==2.?d*1.14:(kind==1.?d*stretch:d*2.3);
    gl_PointSize=clamp(px*diameter,1.5,512.);
    vec2 axis=length(vel.xy)>.00001?normalize(vec2(vel.x,-vel.y)):vec2(0.,1.);
    brush=vec4(kind,stretch,axis);
    tilt=max(.12,abs(viewMatrix[1].z));
    tint=tintFX;
    tint.a*=min(1.,px*diameter*.73);
   }`,fragmentShader:`
   varying vec4 tint;
   varying vec4 brush;
   varying float tilt;
   void main(){
    vec2 q=gl_PointCoord*2.-1.;
    float radius=length(q),shape=brush.x;
    float light=exp(-9.*radius*radius),core=exp(-58.*radius*radius);
    if(shape==1.){
     vec2 local=vec2(dot(q,brush.zw),dot(q,vec2(-brush.w,brush.z)));
     float r=length(local*vec2(1.,brush.y*1.5));
     light=(1.-smoothstep(.58,1.,r))*exp(-2.7*r*r);
     core=exp(-8.*r*r);
    }else if(shape==2.){
     float r=abs(length(q/vec2(1.,tilt))-.87);
     light=(1.-smoothstep(.012,.065,r))+.12*exp(-16.*r);
     core=0.;
    }else if(shape==3.){
     vec2 a=abs(q);
     light+=exp(-29.*min(a.x,a.y))*(1.-smoothstep(.08,1.,radius));
    }
    if(light<.003)discard;
    gl_FragColor=vec4(tint.rgb+core*.24,clamp(light*tint.a,0.,1.));
    #include <colorspace_fragment>
   }`}),t=new T.Points(n,s);return t.name="ParticleKit · 场景粒子",t.renderOrder=7,t.frustumCulled=!1,t.onBeforeRender=o=>{o.getCurrentViewport(i),s.uniforms.viewportHeight.value=i.w},n.setDrawRange(0,0),scene.add(t),{points:t,geometry:n,material:s,palette:new Map}}function particleClear(){const e=railParticles;e.batch&&(e.batch.points.removeFromParent(),e.batch.geometry.dispose(),e.batch.material.dispose()),e.preview=e.batch=e.loaded=null,e.hits.length=0,e.lastLabel=""}function particleImpact(e,n=16760421,i=1){if(!e||!Number.isFinite(e.x+e.y+e.z)||!Number.isFinite(i)||i<=0)return;const s=railParticles;let t=s.hits.find(o=>o.sim.done);if(!t&&s.hits.length<4){const o=Rules.presetFX("impact");o.emitters.forEach((r,p)=>{r.stack.find(a=>a.id==="burst").params.count=[36,8,1][p];const d=r.stack.find(a=>a.id==="sprite").params;d.start=16777215,d.end=16772565}),t={sim:Rules.createFX(o,48),anchor:new T.Vector3,tint:new T.Color,scale:1},s.hits.push(t)}t||(t=s.hits.reduce((o,r)=>o.sim.time>r.sim.time?o:r)),t.sim.reset(),t.anchor.copy(e),t.anchor.y+=.8,t.scale=Math.min(3,i),t.tint.set(n)}function particleTick(e){const n=railParticles,i=n.preview,s=panel==="particles";if((!i||i.sim.done)&&!n.hits.some(a=>!a.sim.done)&&!n.batch?.points.visible&&(!s||!i||n.lastLabel))return;const t=Number.isFinite(e)?Math.max(0,Math.min(.25,e)):0;if(i&&(n.follow&&player&&i.anchor.copy(player.position),i.sim.done||i.sim.step(t)),!s)for(const a of n.hits)a.sim.done||a.sim.step(t);const o=n.batch??=particleBatch(),r=o.geometry.attributes;let p=0;function d(a){if(a.sim.done)return;const{scale:c,anchor:f,tint:h}=a;for(const l of a.sim.particles){if(l.alpha<=.001||l.size<=0)continue;let m=o.palette.get(l.color);m||(o.palette.size>1024&&o.palette.clear(),m=new T.Color(l.color),o.palette.set(l.color,m)),r.position.setXYZ(p,f.x+l.x*c,f.y+l.y*c+.04,f.z+l.z*c),r.velocityFX.setXYZ(p,l.vx*c,l.vy*c,l.vz*c),r.tintFX.setXYZW(p,m.r*h.r,m.g*h.g,m.b*h.b,l.alpha),r.styleFX.setXY(p,l.size*c,l.shape==="spark"?1:l.shape==="ring"?2:l.shape==="star"?3:0),p++}}i&&d(i);for(const a of n.hits)d(a);if(o.points.visible=p>0,o.geometry.setDrawRange(0,p),p)for(const a in r){const c=r[a];c.clearUpdateRanges(),c.addUpdateRange(0,p*c.itemSize),c.needsUpdate=!0}if(s&&i){const a=i.sim,c=$("#fxLive"),f=a.done?"演出结束 · 可重播":a.particles.length+" / "+a.capacity+" 颗　·　丢弃 "+a.dropped;c&&n.lastLabel!==f&&(c.textContent=f,n.lastLabel=f)}}function particleStart(e,n=!0){if(!player)return;const i=railParticles,s=graphics.tier==="low"?1024:4096,t=Rules.parseFX(e);if(t.budget>s){const r=s/t.budget,p=t.stack.find(d=>d.enabled&&d.id==="density");if(p)p.params.gain*=r;else if(t.stack.length<32)t.stack.push({id:"density",enabled:!0,params:{gain:r}});else for(const d of t.emitters)for(const a of d.stack)a.id==="burst"&&(a.params.count=Math.round(a.params.count*r)),a.id==="rate"&&(a.params.rate*=r)}const o=Rules.createFX(t,s);if(i.preview={sim:o,anchor:player.position.clone(),scale:1,tint:new T.Color(16777215)},i.loaded=e,i.lastLabel="",n&&e.loop)for(let r=0;r<6;r++)o.step(.25);panel==="particles"&&particleMenu()}function particleMenu(){if(!player||state==="title")return;const e=railParticles,n=Object.entries(Rules.presetNames).map(([s,t])=>btn(t,"particleStart(Rules.presetFX('"+s+"'))","ghost")).join("");show("particles",`<section class="panel" style="position:absolute;top:4vh;left:3vw;width:min(310px,44vw);max-height:92vh;padding:20px;background:linear-gradient(145deg,#152834ee,#09151be8)">
  <div class="head" style="margin-bottom:12px"><div><small>PARTICLE KIT　/　实时</small><h2 style="font-size:24px">粒子预览</h2></div>${btn("×","pause()","circle")}</div>
  <p style="font-size:13px">游戏已暂停。选择预设，或导入粒子工坊导出的 .fx.json。</p>
  <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px">${n}</div>
  <div class="item" style="margin:14px 0;overflow-wrap:anywhere"><b id="fxName"></b><br><small id="fxLive"></small></div>
  <div class="row" style="gap:7px">${btn("导入文件…","document.getElementById('fxImport').click()")}${btn("重播","particleStart(railParticles.loaded,false)","ghost",!e.loaded)}${btn("清除","particleClear();particleMenu()","ghost",!e.loaded)}</div>
  <input hidden id="fxImport" type="file" accept=".json,application/json">
  <label style="display:block;margin:13px 0;font-size:13px"><input type="checkbox" id="fxFollow" ${e.follow?"checked":""}> 随队员移动</label>
  <small id="fxError" role="status" style="display:block;color:#ffc28b;overflow-wrap:anywhere"></small>
  <div class="row" style="gap:8px;margin-top:10px">${btn(e.loaded?"带入场景":"继续游戏","closeUI()","btn")}${btn("返回暂停","pause()")}</div>
 </section>`),$("#fxName").textContent=e.loaded?e.loaded.name:"未加载粒子",$("#fxLive").textContent=e.loaded?"正在采样…":"请选择一种效果",e.lastLabel="",$("#fxFollow").onchange=s=>{e.follow=s.target.checked};const i=$("#fxImport");i.onchange=async()=>{try{const s=i.files?.[0];if(!s)return;if(s.size>512e3)throw Error("文件超过 500 KiB");const t=Rules.parseFX(JSON.parse(await s.text()));panel==="particles"&&i===$("#fxImport")&&particleStart(t)}catch(s){panel==="particles"&&i===$("#fxImport")&&($("#fxError").textContent="导入失败 · "+s.message)}finally{i.value=""}}}
