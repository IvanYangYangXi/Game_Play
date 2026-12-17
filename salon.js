"use strict";function makeSalon(t){const a=grp(t);function i(o,d,p,h,v){const b=new T.DirectionalLight(o,d);return b.position.set(p,h,v),t.add(b),b}i(16769737,2.05,-3.7,4.8,4.6),i(12509173,.81,4.5,2.85,2.3),i(16760709,2.73,-4.8,3.15,-3.8),i(9557240,1.53,2.25,2.1,-4.8),t.add(new T.HemisphereLight(15986406,9925986,1.05));const l=plates.hall7.clone(),c=plates.defocus7.clone();for(const o of[l,c])o.needsUpdate=!0;const m=new T.CircleGeometry(1.48,100),u=new T.ShaderMaterial({transparent:!0,depthWrite:!1,uniforms:{},vertexShader:`
  varying vec2 point;
  void main(){point=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
  varying vec2 point;
  void main(){
   float r=length(point),a=atan(point.y,point.x);
   float dim=.46*(1.-smoothstep(.62,.975,r));
   float rim=(1.-smoothstep(.001,.006,abs(r-.87)))+.35*(1.-smoothstep(.001,.005,abs(r-.9)));
   float grain=fract(91.87*sin(dot(floor(point*285.),vec2(7.03,9.7))));
   float marks=step(.94,fract(a*22.9183))*(1.-smoothstep(.001,.008,abs(r-.834)));
   float highlight=clamp(.67-.36*point.x-.23*point.y+.075*grain,.1,1.);
   vec3 metal=mix(vec3(.018,.04,.046),vec3(.64,.399,.17),min(1.,rim+marks)*highlight);
   gl_FragColor=vec4(metal,clamp(dim+rim*.8+marks*.7,0.,1.));
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`}),s=[-1,1].map(o=>{const d=contact(a,0,0,.31,.49);d.material=footprint.clone();const p=mesh(a,tilePlane,new T.MeshBasicMaterial({map:radial("#cd85576c","#a76b4c22"),transparent:!0,depthWrite:!1,blending:T.AdditiveBlending}),0,.003,0,.2,.66,1,!1);return p.rotation.x=-PI/2,{side:o,occlusion:d,reflection:p,point:V()}}),r=new T.Mesh(m,u);r.rotation.x=-PI/2,r.position.y=-.008,r.renderOrder=-4,a.add(r);const e=new T.BufferGeometry,n=[],f=[];for(let o=0;o<148;o++){const d=sin(o*17.137)*2.36,p=.03+o*.61803%1*2.73;n.push(d,p,-.78-1.7*(o%41)/41);const h=.29+.71*(o%19)/19;f.push(h,h*.72,h*.45)}e.setAttribute("position",new T.Float32BufferAttribute(n,3)),e.setAttribute("color",new T.Float32BufferAttribute(f,3));const g=new T.Points(e,new T.PointsMaterial({map:amberGlow,size:.026,vertexColors:!0,opacity:.42,transparent:!0,depthWrite:!1,blending:T.AdditiveBlending}));return a.add(g),a.salon={plate:l,close:c,motes:g,shoes:s},t.background=l,a}function wetReflections(t){return t.a.map(a=>{let i;a.root.traverse(e=>{e.isSkinnedMesh&&(i=e)});const l=new T.BufferGeometry,c=i.geometry,m=[],u=c.attributes.position;for(const[e,n]of Object.entries(c.attributes))l.setAttribute(e,n);for(let e=0;e<c.index.count;e+=3){const n=c.index.array;u.getY(n[e])<.3&&u.getY(n[e+1])<.3&&u.getY(n[e+2])<.3&&m.push(n[e],n[e+1],n[e+2])}l.setIndex(m);const s=new T.MeshBasicMaterial({map:i.material.map,color:13078136,transparent:!0,opacity:.47,depthWrite:!1});s.onBeforeCompile=e=>{e.vertexShader=`varying float bootY;
`+e.vertexShader.replace("#include <project_vertex>",`bootY=transformed.y;
    #include <project_vertex>`),e.fragmentShader=`varying float bootY;
`+e.fragmentShader.replace("#include <opaque_fragment>",`
    diffuseColor.a*=1.-smoothstep(.017,.238,bootY);
    vec2 tile=gl_FragCoord.xy*vec2(.19,.43);
    float grain=fract(sin(dot(floor(tile),vec2(41.3,17.7)))*1867.87);
    diffuseColor.a*=.82+.11*(grain-.5)*smoothstep(.01,.16,bootY);
    #include <opaque_fragment>`)};const r=new T.SkinnedMesh(l,s);return r.bindMode=T.DetachedBindMode,r.bind(i.skeleton,i.bindMatrix),r.frustumCulled=!1,r.scale.y=-.76,r.renderOrder=-2,t.rays.add(r),r})}function salonFrame(t,a){const{plate:i,close:l,motes:c,shoes:m}=t.rays.salon;(t.boots??=wetReflections(t)).forEach((n,f)=>{n.visible=f===t.i&&t.scale<1.49,n.rotation.y=t.a[f].root.rotation.y});for(const{side:n,occlusion:f,reflection:g,point:o}of m){t.a[t.i].j["foot"+n].getWorldPosition(o);const p=1-clamp((o.y-.136)/.182,0,1);f.position.set(o.x,.003,o.z+.052),f.scale.set(.22,.39,1),f.material.opacity=p*.96,g.position.set(o.x-.018,.004,o.z+.168),g.material.opacity=.84*p}t.rays.visible=!0;const s=t.scale>1.85?l:i,r=innerWidth/innerHeight/(16/9),e=1+.17*clamp((t.scale-1)/2,0,1);s.repeat.set(Math.min(1,r)/e,Math.min(1,1/r)/e),s.offset.set((1-s.repeat.x)*.3,(1-s.repeat.y)*.52),t.s.background=s,c.position.set(.062*sin(a*.41),.098*sin(a*.28),0)}
