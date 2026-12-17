"use strict";function finishPortrait(p){const h=p.material;if(!p.geometry.attributes._beauty)return;h.metalness=.12,h.roughness=.79,h.normalScale?.set(.36,.36);const a=p.name==="sui";h.customProgramCacheKey=()=>a?"post-sui-10-glove":"post-portrait-5a",h.onBeforeCompile=w=>{w.vertexShader=`attribute vec4 _beauty; varying vec4 zone; varying vec3 restP;
`+w.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 zone=_beauty;restP=position;`),w.fragmentShader=`varying vec4 zone;varying vec3 restP;
`+w.fragmentShader.replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
   float skin=smoothstep(.15,.93,zone.r),lockHair=smoothstep(.12,.92,zone.g),knit=zone.b,eyes=zone.a;
   metalnessFactor=mix(metalnessFactor,.008,max(skin,knit));
   roughnessFactor=mix(roughnessFactor,.68,skin);roughnessFactor=mix(roughnessFactor,.69,lockHair);
   roughnessFactor=mix(roughnessFactor,.59,knit);roughnessFactor=mix(roughnessFactor,.33,eyes);
   float suede=${a?"smoothstep(.303,.333,abs(restP.x))*(1.-smoothstep(1.017,1.041,restP.y))":"0."};
   roughnessFactor=mix(roughnessFactor,.68,suede);
   metalnessFactor=mix(metalnessFactor,.015,suede);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.017,.010,.012)+diffuseColor.rgb*.48,suede);
   diffuseColor.rgb*=1.-.12*smoothstep(.48,.95,max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b))*(1.-skin);`).replace("#include <normal_fragment_maps>",`vec3 plain=normal;
   #include <normal_fragment_maps>
   normal=normalize(mix(normal,plain,max(skin*.92,suede*.96)));`).replace("#include <opaque_fragment>",`
   vec3 eyeVec=normalize(vViewPosition);float edge=1.-clamp(dot(normal,eyeVec),0.,1.);
   vec3 hairAxis=normalize(vec3(0.,1.,0.)-normal*normal.y+vec3(.001));
   float shine=pow(max(0.,1.-abs(dot(hairAxis,normalize(vec3(-.45,.43,1.)+eyeVec)))),6.);
   // Wrap a soft fill around the jaw and eye sockets; retain the scene's
   // coloured key, rim and emissive animation. Do not lift the black lashes.
   float softTurn=1.-smoothstep(.05,.87,dot(normal,normalize(vec3(.32,.48,.81))));
   vec3 fill=vec3(.425,.405,.397)+vec3(.112,.090,.080)*softTurn;
   vec3 portraitLight=outgoingLight*.63+diffuseColor.rgb*fill+vec3(.006,.002,.002);
   outgoingLight=mix(outgoingLight,portraitLight,skin*(1.-eyes*.44));
   outgoingLight+=vec3(.043,.018,.012)*skin*edge*edge;
   ${a?`
   // Broad occlusion from the swept fringe and the chin stays anchored
   // to the head. The cheek's form light follows the moving normal.
   if(restP.y>1.535 && restP.y<1.75 && abs(restP.x)<.09){
    vec3 mm=1000.*restP;
    float lateral=abs(mm.x);
    float sweep=(1.-smoothstep(-44.,9.,mm.x))*smoothstep(1616.,1680.,mm.y-.33*mm.x);
    float turn=1.-smoothstep(-.33,.79,dot(normal,normalize(vec3(.56,.6,.66))));
    float jaw=(1.-smoothstep(1582.,1631.,mm.y-.30*lateral))*(1.-smoothstep(25.,69.,mm.z));
    float neck=smoothstep(1535.,1577.,mm.y)*(1.-smoothstep(1583.,1619.,mm.y))
               *(1.-smoothstep(24.,56.,mm.z))*(1.-smoothstep(29.,49.,lateral))
               *smoothstep(.13,.31,diffuseColor.g)*(1.-lockHair);
    float plane=smoothstep(17.,57.,lateral)*(1.-smoothstep(1632.,1661.,mm.y));
    float shade=skin*(.055+.199*turn+.305*sweep+.14*plane+.23*jaw);
    shade=max(shade,neck*(.39+.13*turn));
    float corner=smoothstep(8.,18.,lateral)*(1.-smoothstep(20.,25.,lateral))
                 *(1.-smoothstep(1.,5.,abs(mm.y-1619.)));
    float liner=smoothstep(13.,22.,lateral)*(1.-smoothstep(45.,50.,lateral))
                *(1.-smoothstep(6.,12.,abs(mm.y-1676.)))*(1.-eyes);
    float ink=(1.-smoothstep(.025,.19,diffuseColor.g))*skin;
    outgoingLight+=ink*(vec3(.036,.012,.009)*corner+vec3(.011,.005,.004)*liner);
    outgoingLight*=1.-vec3(.94,1.,.98)*shade*(1.-eyes*.52);
   }`:""}
   outgoingLight+=vec3(.064,.053,.049)*shine*lockHair*(.18+.82*edge);
   outgoingLight+=vec3(.044,.042,.051)*knit*pow(edge,1.7);
   outgoingLight+=mix(vec3(.043,.062,.085),vec3(.14,.092,.052),smoothstep(-.65,.68,normal.x))*pow(edge,3.)*(1.-skin)*(1.-.8*suede);
   ${a?`
   if(suede>0.){
    float fingers=(1.-smoothstep(.928,.961,restP.y))*(1.-smoothstep(.019,.031,restP.z))*smoothstep(.373,.387,abs(restP.x));
    // The nap catches light along four raised panels and darkens in the
    // valleys. These highlights follow the glove UV splits through the curl.
    vec4 centres=vec4(-.053,-.035,-.014,.010);
    vec4 gap=abs(vec4(restP.z)-centres)/vec4(.0085,.0098,.0105,.0108);
    float ridge=1.-smoothstep(.12,1.07,min(min(gap.x,gap.y),min(gap.z,gap.w)));
    float wrap=.5+.5*dot(normal,normalize(vec3(-.46,.64,.72)));
    vec3 leather=outgoingLight*.92+vec3(.006,.004,.005)+vec3(.038,.031,.028)*edge*edge;
    leather*=1.+fingers*(.64*ridge-.38);
    leather+=fingers*ridge*(.26+.74*wrap)*vec3(.044,.033,.029);
    // A padded back with a pair of curved, saddle-stitched seams. Use the
    // bind coordinates so stitches do not crawl as the palm turns.
    vec3 mmG=restP*1000.;
    float back=smoothstep(362.,392.,abs(mmG.x)+.36*(mmG.y-966.));
    float panel=smoothstep(928.,948.,mmG.y)*(1.-smoothstep(994.,1011.,mmG.y))*back;
    float tG=clamp((mmG.y-938.)/65.,0.,1.);
    float seam=abs(abs(mmG.z+14.+2.*tG)-(18.-8.*tG));
    float piping=1.-smoothstep(.65,2.15,seam);
    float thread=.52+.48*smoothstep(-.2,.35,cos(mmG.y*.92));
    leather+=panel*(.18+.82*wrap)*vec3(.041,.027,.022);
    leather+=panel*piping*thread*(.45+.55*wrap)*vec3(.115,.071,.038);
    leather+=vec3(.023,.013,.010)*wrap*wrap*(1.-fingers);
    outgoingLight=mix(outgoingLight,leather,suede);
   }`:""}
   #include <opaque_fragment>`)}}let silkMesh;function addSilk(p){if(p.k!==0)return;if(!silkMesh){let a;p.root.traverse(t=>{t.isSkinnedMesh&&!a&&(a=t.geometry)});const w=a.attributes.position,M=72,v=100,g=new Float32Array(M*v),l=(t,s)=>clamp(t,0,M-1)*v+(s%v+v)%v;for(let t=0;t<w.count;t++){const s=w.getX(t),o=w.getY(t),e=w.getZ(t)+.023;if(o<1.578||o>1.801)continue;const d=Math.round((o-1.578)*300),V=Math.round(Math.atan2(s,-e)*v/TAU),S=Math.hypot(s,e);for(let _=-2;_<=2;_++)for(let b=-2;b<=2;b++){const f=l(d+_,V+b);g[f]=Math.max(g[f],S-.0017*(_*_+b*b))}}const r=[],u=[],c=[],P=[];let n=145,i=()=>(n=Math.imul(n,1664525)+1013904223>>>0)/4294967296;for(let t=0;t<285;t++){const s=(i()-.5)*2.85,o=1.668+i()*.107,e=o-.044-.046*i(),d=.095+.11*i(),V=i()*TAU,S=29e-5+48e-5*i(),_=i()**3,b=C([2364700,3283744,5780536,1314581,3610652][t%5]),f=[];for(let x=0;x<=14;x++){const z=x/14,k=o+(e-o)*z,F=s+d*(z-.55)-.14*sin(PI*z)+.022*sin(V+z*5),A=Math.round((Math.max(1.613,k)-1.578)*300);let j=g[l(A,Math.round(F*v/TAU))]||.083;j+=.001+.002*i()+.004*_*sin(PI*z)+.002*z**3,f.push(new T.Vector3(j*sin(F),k-1.5228,-.023-j*cos(F)))}for(let x=0;x<3;x++)for(let z=1;z<f.length-1;z++)f[z].lerp(f[z-1].clone().lerp(f[z+1],.5),.66);for(let x=0;x<=14;x++){const z=f[x],k=x/14,F=S*(1-k**1.6)*Math.min(1,k*7),A=r.length/3;for(const j of[-1,1]){r.push(z.x+j*F*cos(s),z.y,z.z+j*F*sin(s)),u.push((j+1)/2,k);const B=b.clone().lerp(C(7150370),.24*k**4);c.push(B.r,B.g,B.b)}x&&P.push(A-2,A-1,A,A,A-1,A+1)}}const m=new T.BufferGeometry;for(const[t,s,o]of[["position",r,3],["uv",u,2],["color",c,3]])m.setAttribute(t,new T.Float32BufferAttribute(s,o));m.setIndex(P),silkMesh=m}const h=new T.ShaderMaterial({side:T.DoubleSide,depthWrite:!1,transparent:!0,vertexColors:!0,uniforms:{clock:{value:0},gust:{value:0}},vertexShader:`uniform float clock,gust; varying vec3 tint;varying vec2 st;
   void main(){st=uv;tint=color;vec3 p=position;
   p.x+=uv.y*uv.y*(.0028+.0065*gust)*sin(clock*3.+position.z*23.+uv.y*1.8);
   p.z-=uv.y*uv.y*(.002+.012*gust);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:`varying vec3 tint;varying vec2 st;
   void main(){float core=1.-smoothstep(.18,.52,abs(st.x-.5));
   gl_FragColor=vec4(tint*(1.24+.44*sin(st.y*8.)),core*.47*(1.-smoothstep(.75,1.,st.y)));
   #include <colorspace_fragment>
  }`});h.forceSinglePass=!0;const y=new T.Mesh(silkMesh,h);y.userData.owned=!0,y.name="夜燕 · 细发",y.frustumCulled=!1,p.j.head.add(y),p.silk=h.uniforms}function silkTime(p,h,y){p.silk&&(p.silk.clock.value=y,p.silk.gust.value+=((h==="Idle"?0:h==="Run"?.53:1)-p.silk.gust.value)*.23)}function gloveNormals(p,h,y=!1){const{position:a,normal:w}=p.attributes,M=p.index.array,v=new Float32Array(w.count*3),g=new Map,l=new Map;for(let t=0;t<a.count;t++){if(Math.abs(a.getX(t))<.302||a.getY(t)>1.054)continue;const s=[a.getX(t),a.getY(t),a.getZ(t)].map(e=>Math.round(e*1e5)).join(":");let o=g.get(s);o||(o={p:new T.Vector3().fromBufferAttribute(a,t).add(new T.Vector3().fromArray(h,3*t)),n:new T.Vector3,links:new Set},g.set(s,o)),l.set(t,o)}const r=new T.Vector3,u=new T.Vector3,c=[];for(let t=0;t<M.length;t+=3){const s=l.get(M[t]);if(!s)continue;const o=l.get(M[t+1]),e=l.get(M[t+2]);!o||!e||(r.subVectors(o.p,s.p).cross(u.subVectors(e.p,s.p)).normalize(),s.n.add(r),o.n.add(r),e.n.add(r),c.push([s,o,e]),s.links.add(o).add(e),o.links.add(s).add(e),e.links.add(s).add(o))}for(const t of g.values())t.n.normalize();const P=new T.Vector3,n=new T.Vector3,i=new T.Vector3,m=new T.Vector3;for(let t=0;y&&t<7;t++){let s=0;for(const[o,e,d]of c){if(o.p.y>.969||o.p.x>0)continue;P.copy(o.n).add(e.n).add(d.n).normalize(),n.subVectors(e.p,o.p),i.subVectors(d.p,o.p);const V=r.crossVectors(n,i).dot(P);if(V>=43e-7)continue;const S=(43e-7-V)/Math.max(1e-6,n.lengthSq()+i.lengthSq()+e.p.distanceToSquared(d.p));m.subVectors(e.p,d.p).cross(P),o.p.addScaledVector(m,S),m.crossVectors(i,P),e.p.addScaledVector(m,S),m.crossVectors(P,n),d.p.addScaledVector(m,S),s++}if(!s)break;for(const o of g.values())o.n.set(0,0,0);for(const[o,e,d]of c)r.subVectors(e.p,o.p).cross(u.subVectors(d.p,o.p)).normalize(),o.n.add(r),e.n.add(r),d.n.add(r);for(const o of g.values())o.n.normalize()}if(y)for(const[t,s]of l)s.p.x<0&&a.getY(t)<.989&&r.copy(s.p).sub(u.fromBufferAttribute(a,t)).toArray(h,3*t);for(const[t,s]of l){if(!s.n.lengthSq())continue;r.copy(s.n).multiplyScalar(s.links.size*.85);for(const e of s.links)e.n.dot(s.n)>.22&&r.add(e.n);const o=clamp((1.043-a.getY(t))/.021,0,1);r.normalize(),u.fromBufferAttribute(w,t),!(a.getY(t)>1.014&&r.dot(u)<0)&&r.sub(u).multiplyScalar(o).toArray(v,3*t)}return new T.BufferAttribute(v,3)}const gloveStations=[[898,382,.13,16.8,932,2.47,7.8],[875,394,.22,19.6,925,2.89,6.2],[866,400,.2,22.3,921,3.18,3.4],[873,396,.21,21,923,2.7,.6]];function gloveShape(p,h,y,a,w,M,v){const g=Math.abs(y)*1e3,l=a*1e3,r=w*1e3;if(l>=992)return;const u=L=>(L=clamp(L,0,1),L*L*(3-2*L)),c=h*3,P=M>0?2:0,n=u((r-10)/15)*u((383-g)/12),i=u((992-l)/53),m=u((982-l)/61),t=r+.5*(g-393)<-46.5?0:r<-26?1:r<-2?2:3,[s,o,e,d,V,S,_]=gloveStations[t],b=clamp((937-l)/(937-s),0,1.02),f=u((959-l)/31),x=u((963-l)/40),z=(g-379)*.19+6.2-((r+13)/40)**2*2.4;let k=0,F=0,A=0;if(v&&M<0){const L=o-P+e*(936-l),I=12.3*Math.tanh((g-L)/9.3),G=-.38+S*b-.018*clamp(l-937,0,19),Y=d+I,Z=389+Y*cos(G)+3.6*f*(1-b),D=V-Y*sin(G)+(925-V)*(1-u((953-l)/24));k=(1-x)*i*z+(Z-g)*x,F=(D-l)*x+2*i*(1-x),A=_*f+1.8*b*b,k=k*(1-n)+n*(29*m*m+5*i),F=F*(1-n)-n*7*m,A=A*(1-n)-n*27*m,F+=3*i,k+=i*(1-n)}else{const L=v?[1.03,1.02,.51,.67][t]:[1.28,1.14,1.02,.82][t],I=b*L,G=(937-s)/L,Y=g-o+P-e*(936-l);k=(G+Y)*(cos(I)-1)*f,F=(b*(937-s)-(G+Y)*sin(I))*f,A=b*b*(v?[3.1,1.3,-.2,-2.6][t]:[6,4,2,-4][t]),k=k*(1-n)+n*6*m+i*(v?1.7:2.8),F=F*(1-n)-n*2*m,A=A*(1-n)-n*(v?7:11)*m}const j=u((992-l)/38)*(1-u((937-l)/29)),B=g-(380+.29*(962-l)-.007*(r+13)**2);k+=5.1*Math.tanh(B/15)*j*(1-.7*n),v&&M>0&&(F+=u(b)*[4.2,5.8,-2.5,1.5][t]*(1-n),k+=u(b)*[-1.2,-3,1.5,-.4][t]*(1-n));const q=(M>0?.32:-.22)*u((989-l)/50),H=M>0?394:391,U=g+k-H,X=r+A+11;k+=U*(cos(q)-1)-X*sin(q),A+=U*sin(q)+X*(cos(q)-1),p[c]=M*k*.001,p[c+1]=F*.001,p[c+2]=A*.001}function poseGlove(p){if(p.k!==0)return;let h;if(p.root.traverse(a=>{a.isSkinnedMesh&&(h=a)}),!h)return;const y=h.geometry;if(!y.morphAttributes.position){const{position:a,skinIndex:w,skinWeight:M}=y.attributes,v=new Float32Array(a.count*3),g=new Float32Array(a.count*3),l=new Float32Array(a.count*3),r=new Float32Array(a.count*3);for(let c=0;c<a.count;c++){let P=0;for(let e=0;e<4;e++)w.getComponent(c,e)===9&&(P+=M.getComponent(c,e));const n=a.getX(c),i=a.getY(c),m=a.getZ(c);if(i>.885&&i<1.14&&m<-.069&&Math.abs(n)<.25){const e=clamp((-m-.069)/.068,0,1)*clamp((.25-Math.abs(n))/.09,0,1),d=clamp((1.14-i)/.16,0,1),V=Math.atan2(n,-m),S=.009*Math.sin(V*19+.9*d)+.004*Math.sin(V*31-.8*d);g[c*3+2]=(.031+S)*e*d,g[c*3+1]=(-.037+.006*cos(V*19))*e*d,g[c*3]=-.3*S*Math.sin(V)*e*d}if(i>.78&&i<1.13&&Math.abs(n)<.29&&m<.105){const e=f=>(f=clamp(f,0,1),f*f*(3-2*f)),d=Math.hypot(n,m*1.28);let V=0;for(let f=0;f<4;f++){const x=w.getComponent(c,f);(x===4||x===10)&&(V+=M.getComponent(c,f))}const S=(1-e((V-.1)/.35))*e((1.105-i)/.162)*e((i-.78)/.074)*e((d-.126)/.072)*e((.29-Math.abs(n))/.045)*e((.104-m)/.074),_=Math.atan2(n,-m),b=.94+.12*sin(15*_+3*i);r[3*c]=n*.52*S*b,r[3*c+1]=(.057+.015*sin(_*5))*S,r[3*c+2]=Math.min(0,m)*.68*S*b}let t=0;for(let e=0;e<4;e++)w.getComponent(c,e)===15&&(t+=M.getComponent(c,e));const s=Math.max(P,t),o=n<0?-1:1;s>.12&&i<.992&&(gloveShape(v,c,n,i,m,o,!0),gloveShape(l,c,n,i,m,o,!1))}y.morphTargetsRelative=!0,y.morphAttributes.position=[new T.BufferAttribute(v,3),new T.BufferAttribute(g,3),new T.BufferAttribute(l,3),new T.BufferAttribute(r,3)];const u=new T.BufferAttribute(new Float32Array(a.count*3),3);y.morphAttributes.normal=[gloveNormals(y,v,!0),u,gloveNormals(y,l),u]}h.updateMorphTargets(),p.glove=h}
