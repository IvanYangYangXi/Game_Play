"use strict";const emberLight=new T.PointLight(16737574,0,7,2);scene.add(emberLight);const smokeNoise=`
float hash21(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float mist(vec2 p){vec2 f=fract(p);f=f*f*(3.-2.*f);vec2 i=floor(p);return mix(mix(hash21(i),hash21(i+vec2(1.,0.)),f.x),mix(hash21(i+vec2(0.,1.)),hash21(i+1.),f.x),f.y);}
float plume(vec2 p){return .58*mist(p)+.29*mist(p*2.08+4.)+.13*mist(p*4.6-6.);}
`;function flareMaterial(e,a){const o=new T.ShaderMaterial({transparent:!0,side:T.DoubleSide,depthWrite:!1,blending:T.AdditiveBlending,uniforms:{tint:{value:C(e)},age:{value:0},strength:{value:1}},vertexShader:`
 varying vec2 st;varying vec3 worldP;
 void main(){st=uv;vec4 wp=modelMatrix*vec4(position,1.);worldP=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}`,fragmentShader:`varying vec2 st;varying vec3 worldP;uniform vec3 tint;uniform float age,strength;
 ${smokeNoise}
 void main(){
   vec2 q=st;
   float raw=plume(vec2(q.x*13.-age*6.,q.y*3.+age*3.));
   float heat=0.,alpha=0.;
   ${a===0?`
   float head=min(1.06,.24+age*2.4),tail=max(-.03,age*1.06-.23);
   float reach=smoothstep(tail-.02,tail+.19,q.x)*(1.-smoothstep(head-.15,head,q.x));
   float width=pow(max(.0,sin(3.14159*q.x)),.65);
   float v=q.y+.07*(raw-.5);
   float edge=exp(-abs(v-.805)*42.)+.36*exp(-abs(v-.94)*74.);
   float glow=exp(-abs(v-.78)*6.4);
   float fibres=mist(vec2(q.x*8.-age*4.,v*29.+2.*raw));
   float peel=smoothstep(.21,.77,raw+fibres*.2-age*.23);
   heat=edge+.37*glow+.35*pow(fibres,6.);
   alpha=reach*width*(.38*glow+1.18*edge+peel*smoothstep(.03,.72,v)*(.15+.57*fibres))*(1.-smoothstep(.83,1.,v))*(1.-age*age);
   `:`
   float r=length(q-.5)*2.,d=abs(r-(.15+.79*pow(age,.6)));
   heat=exp(-d*56.)*.81;
   alpha=(heat+.32*exp(-d*9.))*(1.-age)*(.14+.66*raw)*smoothstep(.03,.15,age);
   `}
   vec3 fire=mix(tint*.92,vec3(1.,.63,.135),smoothstep(.18,.71,heat));
   fire=mix(fire,vec3(1.,.96,.68),smoothstep(.7,1.05,heat));
   if(tint.b>tint.r)fire=mix(tint,vec3(.86,1.,1.),min(1.,heat));
   gl_FragColor=vec4(fire,clamp(alpha*strength,0.,1.));
   #include <colorspace_fragment>
 }`});return o.forceSinglePass=!0,o}function emitLight(e,a){emberLight.color.set(16737574),emberLight.position.copy(e),emberLight.position.y+=1.85,emberLight.position.addScaledVector(face,1.38),emberLight.intensity=Math.max(emberLight.intensity,a)}function flareObject(e,a,o,r,f){const p=flareMaterial(a,o),s=new T.Mesh(e,p);s.position.copy(f),scene.add(s);const l={root:s,own:p,life:r,ttl:r,flame:o};return fx.push(l),l}function arc(e,a,o,r=1.38,f=0,p=!1){const s=o===colors[0],l=s&&party[0]&&[2,7,8,17,18].includes(party[0].specialty),u=l?clamp(chain,0,4):0,h=l?[.217,.196,.236,.25,.32][u]:.34,m=l?[.89,.76,1.17,1.31,1.52][u]:Math.min(1.74,r),n=flareObject(sweepMesh(m),s?15016214:o,0,h,e);l&&(n.own.uniforms.strength.value=[.76,.62,.83,.75,.94][u]);const c=n.root;c.position.y+=.97+f,c.rotation.order="YXZ",n.turn=p?-1:1,n.r=a,c.rotation.y=Math.atan2(face.x,face.z)-.75*n.turn,c.rotation.z=(chain%2?1:-1)*(.187+f*.135)*n.turn,c.rotation.x=f*.12,c.scale.set(.74*a,a,.74*a),p&&(c.scale.x*=-1),s&&emitLight(e,l?3.3+u*.74:6.8)}function bloom(e,a,o){const r=flareObject(tilePlane,a,2,.48,e).root;r.rotation.x=-PI/2,r.position.y=.055,r.scale.setScalar(2*o)}function tongues(e,a,o=!1){const r=o?108:54,f=geos["coals"+r]??=(()=>{const n=new T.InstancedBufferGeometry().copy(tilePlane),c=[];for(let i=0;i<r;i++)c.push(2.399963*i,i*53%113/113,i*79%103/103,i*41%89/89);return n.setAttribute("seed4",new T.InstancedBufferAttribute(new Float32Array(c),4)),n.instanceCount=r,n})(),p=new T.ShaderMaterial({transparent:!0,depthWrite:!1,side:T.DoubleSide,uniforms:{age:{value:0},radius:{value:a},focusEcho:{value:(focusEnemy()?.p||e).clone()}},vertexShader:`attribute vec4 seed4;uniform float age,radius;uniform vec3 focusEcho;varying vec2 st;varying vec3 shape;
 void main(){
  float u=clamp((age-.29*seed4.w)/(.51+.18*seed4.z),0.,1.);
  float a=seed4.x+u*.39,dist=radius*(.29+.64*seed4.y)*(.25+.85*(1.-pow(1.-u,3.)));
  float drift=sin(3.14159*u);
  float spread=radius*(.088+.14*seed4.w)*(.33+.75*drift);
  float rise=spread*(1.06+1.64*seed4.z);
  vec3 center=vec3(sin(a)*dist,.018+rise*(.37+.46*u)+u*u*radius*.074,cos(a)*dist);
  vec4 mv=modelViewMatrix*vec4(center,1.);
  vec4 pivot=modelViewMatrix*vec4(0.,0.,0.,1.);
  float foreground=smoothstep(.05,radius*.58,mv.z-pivot.z);
  float centerFade=smoothstep(.035,.30,abs(mv.x-pivot.x)/radius);
  vec4 aim=viewMatrix*vec4(focusEcho+vec3(0.,.92,0.),1.);
  vec2 separation=(mv.xy/min(-.1,mv.z)-aim.xy/min(-.1,aim.z))*abs(mv.z);
  float clearTarget=.26+.74*smoothstep(.32,1.57,length(separation));
  mv.xy+=vec2(position.x*spread*1.27,position.y*rise);
  st=uv;shape=vec3(u,seed4.x,(1.-.94*foreground)*(.30+.7*centerFade)*clearTarget);
  gl_Position=projectionMatrix*mv;
 }`,fragmentShader:`varying vec2 st;varying vec3 shape;
 ${smokeNoise}
 void main(){
  vec2 p=st*2.-1.;p.x*=1.18+.28*p.y;
  float stream=shape.x*3.2;
  float twist=plume(vec2(1.45*p.x+shape.y,2.6*p.y-stream));
  p.x+=.4*(twist-.5)*st.y+.14*sin(3.*st.y+shape.y+stream)*st.y;
  float n=plume(vec2(p.x*3.4+shape.y+twist,p.y*1.95-stream*1.6));
  n=.62*n+.38*plume(vec2(p.x*7.+twist*1.5,p.y*2.3-stream*2.9));
  float sway=(n-.5)*(.24+.44*st.y);
  float d=length(vec2((p.x+sway)*(.56+.91*st.y),p.y));
  d+=.46*(.52-n);
  float value=(1.-smoothstep(.17,.84,d-.22*(n-.5)))*smoothstep(.26,.66,n);
  float edge=1.-smoothstep(.68,.98,max(abs(p.x),abs(p.y)));
  float life=smoothstep(.0,.16,shape.x)*(1.-smoothstep(.27,.94,shape.x));
  vec3 col=mix(vec3(.61,.007,.001),vec3(1.,.245,.008),smoothstep(.17,.62,value));
  col=mix(col,vec3(1.,.81,.32),smoothstep(.66,.93,value));
  gl_FragColor=vec4(col,value*edge*life*shape.z*.76);
  #include <colorspace_fragment>
 }`});p.forceSinglePass=!0;const s=new T.Mesh(f,p);s.frustumCulled=!1,s.position.copy(e),scene.add(s);const l=o?.89:.64;fx.push({root:s,own:p,life:l,ttl:l,flame:3}),emitLight(e,o?12:6.5);const u=o?33:15,h=new T.InstancedMesh(geos.ash??=new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:16755533,transparent:!0,blending:T.AdditiveBlending,depthWrite:!1}),u),m=new T.Object3D;for(let n=0;n<u;n++){const c=n*2.4,i=a*(.2+.67*Math.random());m.position.set(sin(c)*i,rand(.22,1.46),cos(c)*i),m.rotation.set(rand(-.42,.42),c,rand(-.69,.69)),m.scale.set(.012,rand(.022,.107),.012),m.updateMatrix(),h.setMatrixAt(n,m.matrix)}h.position.copy(e),scene.add(h),fx.push({root:h,own:h.material,ash:!0,life:.91,ttl:.91})}function updateEmber(e,a,o){const r=e.root;if(e.ash){r.position.y+=o*2.4*(1-a),r.scale.setScalar(.61+.63*a),r.material.opacity=1-a*a;return}if(e.own.uniforms.age.value=e.transient?Math.max(.39,a):a,!e.transient&&e.flame===0){const f=e.r*(.74+.24*(1-(1-a)**3));r.scale.set(e.turn*f,f,f),r.rotation.y+=o*e.turn*3.1}}let cueList=[];function cueAt(e,a){cueList.push({delay:e,fn:a,owner:party[hero]})}function tickCues(e){const a=cueList;cueList=[];for(const o of a)!o.owner||o.owner!==party[hero]||stun>0||dash>0||!run||((o.delay-=e)>0?cueList.push(o):o.fn())}function traceLight(e,a){if(e.k||!e.regalia.visible||!run||panel||anim<=0||guard>0||dash>0){e.trail=null;return}const o=1-anim/e.duration;if(o<.1||o>.82){e.trail=null;return}const r=e.orbitPoint(V()),f=e.orbitPoint(V(),!0),p=e.trail;if(e.trail={near:r,far:f,time:t,clip:e.specialty},!p||p.clip!==e.specialty||t-p.time>.1||p.far.distanceToSquared(f)>4.3){e.samples=[e.trail],e.trace=null;return}if(p.far.distanceToSquared(f)<6e-4)return;const s=e.samples??=[];for(s.unshift(e.trail);s.length&&t-s.at(-1).time>.106;)s.pop();if(s.length<2)return;const l=48;if(!e.trace||!e.trace.root.parent){const n=new T.BufferGeometry,c=new Float32Array((l+1)*6),i=new Float32Array((l+1)*4),d=[];for(let v=0;v<=l;v++){for(const M of[0,1])i[4*v+M*2]=1-v/l,i[4*v+M*2+1]=M;const g=2*v;v&&d.push(g-2,g-1,g,g,g-1,g+1)}n.setAttribute("position",new T.BufferAttribute(c,3)),n.setAttribute("uv",new T.BufferAttribute(i,2)),n.setIndex(d);const w=e.trace=flareObject(n,15808792,0,.17,V());w.root.frustumCulled=!1,w.transient=!0,w.r=1,w.turn=1}const u=e.trace,h=u.root.geometry.attributes.position;u.ttl=.099,u.own.uniforms.age.value=.42;const m=Math.sqrt(p.far.distanceToSquared(f))/Math.max(.008,a);u.own.uniforms.strength.value=clamp((m-1.28)/8.8,.06,1.17)*([5,6,16].includes(e.specialty)?.52:1);for(let n=0;n<=l;n++){const c=n*(s.length-1)/l,i=Math.min(s.length-2,Math.floor(c)),d=c-i,w=s[Math.max(0,i-1)],v=s[i],g=s[i+1],M=s[Math.min(s.length-1,i+2)];for(let S=0;S<2;S++){const q=S?"far":"near",A=w[q],P=v[q],B=g[q],F=M[q];let x=(1-d)**3/6,y=d*d*d/6,b=(4-6*d*d+3*d*d*d)/6,z=1-x-b-y;i===0&&(b+=2*x,z-=x,x=0),i===s.length-2&&(z+=2*y,b-=y,y=0),h.setXYZ(2*n+S,A.x*x+P.x*b+B.x*z+F.x*y,A.y*x+P.y*b+B.y*z+F.y*y,A.z*x+P.z*b+B.z*z+F.z*y)}}h.needsUpdate=!0}
