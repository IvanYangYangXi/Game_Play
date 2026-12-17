"use strict";const Spell6=(()=>{const Q=[],et=new Map,at=[],C=Math.PI,K=2*C,{sin:h,cos:O}=Math,ut=(o,i,s)=>o.map((c,e)=>c+(i[e]-c)*s),A=(o,i,s=1)=>o.map((c,e)=>c+i[e]*s),V=(o,i,s,c=0)=>[h(o)*i,s,O(o)*i+c],X=(o,i,s,c)=>e=>{const u=1-e;return o.map((k,b)=>u*u*u*k+3*e*u*u*i[b]+3*u*e*e*s[b]+e*e*e*c[b])},y=o=>Math.pow(Math.max(0,h(C*o)),.65),mt=`
  uniform float clock6,water6,phase6,screen6,accent6;
  uniform vec3 actor6,target6,wrist6;
  // In perspective, prevent nearby streaks washing out a face or a lock.
  float visibility6(vec4 mv){
   vec4 ac=viewMatrix*vec4(actor6,1.),ta=viewMatrix*vec4(target6,1.);
   vec4 clip=projectionMatrix*mv;
   vec4 ca=projectionMatrix*ac,ct=projectionMatrix*ta;
   vec2 ndc=clip.xy/max(.01,clip.w);
   vec2 ratio=vec2(projectionMatrix[1][1]/projectionMatrix[0][0],1.);
   // Measure at each subject's own depth, including streaks BEHIND its
   // silhouette. A hidden point of origin must not read as a head ornament.
   float maskA=length((ndc-ca.xy/max(.01,ca.w))*ratio*abs(ca.w)/projectionMatrix[1][1]*vec2(1.3,.82));
   float maskT=length((ndc-ct.xy/max(.01,ct.w))*ratio*abs(ct.w)/projectionMatrix[1][1]*vec2(.97,.81));
   float protect=.09+.91*smoothstep(.24,.76,maskA);
   protect*=.08+.92*smoothstep(.32,.88,maskT);
   if(phase6>.5&&phase6<1.5&&water6<.5){
    protect=(.2+.8*smoothstep(.11,.48,maskA))*(.17+.83*smoothstep(.17,.55,maskT));
   }
   if(phase6>2.5&&water6<.5){
    // Do not mask out the roots at the scapulae. The actor's own depth
    // occludes their inner ends; only the face needs a film close-up mask.
    protect=.11+.89*smoothstep(.071,.257,maskA);
    protect*=1.-smoothstep(.866,.94,clock6)*(1.-smoothstep(.33,.91,maskT));
   }
   return protect*smoothstep(.43,1.54,-mv.z);
  }
  vec3 form6(vec3 p){
   if(phase6>2.5){
    float fan=smoothstep(.22,.59,clock6);
    float span=min(1.,abs(p.x)*.52+abs(p.y)*.28);
    float swing=sin(clock6*9.+2.5*p.y+abs(p.x)*1.44);
    p.x*=.7+.3*fan+span*swing*.034;
    p.z+=.22*span*swing;
    p.y+=span*(.085*sin(clock6*12.+abs(p.x)*3.)-.23*(1.-fan));
    if(water6<.5){
     float gather=smoothstep(.78,1.06,clock6);
     p.y+=span*(.16*sin(p.x*2.5+clock6*6.5)-.75*gather);
     p.x*=1.+.095*gather;
    }
    if(water6>.5){
     float turn=(clock6-.58)*2.46;
     p.xz=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*p.xz;
    }
   }else if(phase6>1.5){
    float peak=mix(.19,.24,water6);
    float birth=1.-pow(1.-clamp(clock6/peak,0.,1.),3.);
    float tail=max(0.,clock6-peak);
    p.xz*=.18+.82*birth+tail*(.27+.23*water6);
    p.y=.04+(p.y-.04)*(.12+.88*birth)*(1.-.82*smoothstep(peak+.015,mix(.55,.79,water6),clock6));
   }else if(water6>.5&&phase6<.5){
    vec3 pivot=vec3(.48,.42,2.52);
    float turn=.49*(clock6-.2)*3.4;
    vec3 q=p-pivot;
    q.xz=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*q.xz;
    p=pivot+q*(1.12-.12*smoothstep(0.,.2,clock6)-.96*smoothstep(.2,.49,clock6));
   }
   return p;
  }
 `,wt=mt+`
  attribute vec3 axis6;
  attribute vec4 timing6,stroke6;
  varying vec4 ink;
  varying vec2 st;
  void main(){
   st=uv;
   float u=uv.x,v=uv.y,mode=stroke6.x,w=stroke6.y;
   float a=clock6-timing6.x;
   float opacity=smoothstep(0.,timing6.y-timing6.x,a)*(1.-smoothstep(timing6.z,timing6.w,clock6));
   vec3 p=form6(position);
   if(mode>6.5){
    p+=(wrist6-vec3(-.22,.94,.29))*(1.-u)*(1.-u);
    mode=1.;
   }
   if(mode<.5){
    float breeze=sin(u*11.+clock6*10.+stroke6.w)*.085;
    p+=axis6*(v+breeze);
   }
   vec4 mv=modelViewMatrix*vec4(p,1.);
   vec4 clip=projectionMatrix*mv;
   if(mode>5.5){
    p+=axis6*v;
    p.y+=.074*sin(u*8.51+stroke6.w-clock6*4.8)+.22*clock6;
    p.z+=.14*sin(clock6*2.72+u*4.7+stroke6.w);
    mv=modelViewMatrix*vec4(p,1.);
   }else if(mode>4.5){
    p.y+=.038*sin(28.*u+4.*v+stroke6.w+clock6*17.)*(v+1.);
    mv=modelViewMatrix*vec4(p,1.);
   }else if(mode>.5){
    vec3 viewDir=mat3(modelViewMatrix)*axis6;
    vec2 tang=viewDir.xy+mv.xy*viewDir.z*projectionMatrix[2][3]/min(-.01,mv.z);
    vec2 ortho=vec2(-tang.y,tang.x)/max(.00001,length(tang));
    float texel=2.*abs(clip.w)/(screen6*projectionMatrix[1][1]);
    mv.xy+=ortho*max(w,texel*1.56)*v;
    opacity*=min(1.,w/max(.00001,texel)*1.25);
   }
   ink=vec4(mode,stroke6.z*opacity*visibility6(mv)*accent6,stroke6.w,a);
   gl_Position=projectionMatrix*mv;
  }
 `,yt=`
  uniform float clock6,water6,phase6;
  varying vec4 ink;
  varying vec2 st;
  float grain(vec2 p){
   vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   vec4 h=fract(sin(dot(a,vec2(17.13,61.71))+vec4(0.,17.13,61.71,78.84))*2713.71);
   return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);
  }
  void main(){
   float u=st.x,v=st.y,d=abs(v),m=ink.x;
   float a=ink.y*smoothstep(0.,.09,u)*(1.-smoothstep(.91,1.,u));
   if(a<.001)discard;
   float seed=ink.z,flow=u*12.-clock6*7.+seed;
   vec3 ember=mix(vec3(.55,.005,.002),vec3(.032,.201,.284),water6);
   vec3 flare=mix(vec3(1.,.155,.016),vec3(.37,.745,.86),water6);
   vec3 pearl=mix(vec3(1.,.81,.56),vec3(.89,1.,1.),water6);
   vec3 c=ember;
   float cover=.61;
   if(m>5.5){
    float distortion=grain(vec2(flow*.49,v*1.67));
    float veil=grain(vec2(flow-2.*distortion,v*4.16+distortion*2.1));
    float width=abs(v+.32*(distortion-.56));
    a*=smoothstep(.15,.79,veil)*exp(-4.*width*width)*(1.-smoothstep(.68,1.,d));
    c=mix(vec3(.64,.28,.19),vec3(.27,.53,.59),water6);
    cover=.57;
   }else if(m>4.5){
    float h=.5+.5*v;
    float scale=u*22.+2.8*h+seed-clock6*5.;
    float foam=grain(vec2(scale*2.3,h*19.-clock6*8.));
    float lobe=grain(vec2(scale*.43,h*3.4-clock6*2.));
    float wake=grain(vec2(1.7*scale+2.2*lobe,h*4.5-clock6*6.));
    float curl=h+.035*(foam-.5);
    float skin=pow(clamp(1.-abs(curl-.93+.033*(lobe-.5)),0.,1.),22.);
    float vein=pow(max(0.,wake),5.)*smoothstep(.21,.9,h)*lobe;
    float rim=skin*(.13+.8*smoothstep(.32,.84,foam))+.46*vein;
    c=mix(vec3(.018,.135,.224),vec3(.32,.59,.73),lobe*.73+.25*h);
    c=mix(c,pearl,clamp(1.75*rim,0.,1.));
    float lace=smoothstep(.17,.7,wake*.62+foam*.26+lobe*.33);
    a*=(.07+.23*lobe+.35*wake*lace+1.11*rim)*smoothstep(0.,.17,h);
    a*=1.-smoothstep(.85,1.,h)*smoothstep(.22,.68,1.-foam);
    cover=.89;
   }else if(m<.5){
    // A translucent twisting film, streaks of refracted light and a fine rim.
    float warp=v+.092*sin(flow*.63+v*4.)+.04*sin(flow*1.7-v*2.);
    float fil=grain(vec2(flow*1.6,warp*13.));
    float veils=grain(vec2(flow*.54,warp*4.8));
    float l=abs(warp-.42*sin(2.1*flow*.25+seed));
    float rim=exp(-l*29.)*.48+exp(-abs(warp+.65)*47.)*.52;
    float spec=pow(max(0.,fil),5.)*(.25+veils)+rim;
    c=mix(ember*(.52+.43*veils),flare,min(1.,spec*1.55));
    c=mix(c,pearl,smoothstep(.6,1.13,spec));
    float cut=smoothstep(.12,.68,veils+.34*fil-.18*d);
    a*=(.13+.29*veils+.17*fil+spec)*(.36+.64*cut)*(1.-smoothstep(.56,1.,d));
    cover=.78;
    if(water6<.5){
     float hot=grain(vec2(flow*1.17+veils*2.,warp*6.-clock6*3.));
     float plume=abs(warp+.47*(hot-.5)+.27*(veils-.4));
     float vein=exp(-plume*5.7)*(.14+.92*hot)+rim*.49;
     float lick=smoothstep(.26,.74,.39*fil+.61*hot+.18*veils-.24*plume);
     c=mix(ember,flare,clamp(1.94*vein+.22*lick,0.,1.));
     c=mix(c,pearl,smoothstep(.58,1.05,vein));
     a*=.25+1.53*lick+.47*vein;
     cover=.94;
    }
   }else if(m<2.5){
    float light=exp(-d*d*32.);
    float breath=.68+.24*sin(flow*1.42)+.08*sin(flow*3.1);
    c=mix(m<1.5?flare:ember,m<1.5?pearl:flare,light*breath);
    a*=(light+.25*exp(-4.4*d*d))*(.83+.17*breath);
    cover=m<1.5?.14:.48;
    if(water6<.5){
     float fleck=grain(vec2(flow*1.77+seed,v*.83+clock6*1.9));
     float gleam=smoothstep(.21,.85,fleck)*breath;
     c=mix(ember,flare,.33+.58*gleam);
     c=mix(c,pearl,smoothstep(.38,.94,light*gleam));
     a*=.24+.83*gleam;
     cover=.71;
    }
   }else if(m<3.5){
    c=mix(ember,flare,.1);
    a*=exp(-5.*d*d)*(.34+.66*grain(vec2(flow,v)));
    cover=.16;
   }else{
    float rain=fract((6.+seed*.89)*u-clock6*(8.5+seed*.82)+seed);
    float bead=smoothstep(.31,.46,rain)*(1.-smoothstep(.46,.68,rain));
    float skip=grain(vec2(u*8.-clock6*5.6,seed*4.));
    c=mix(flare,pearl,.82);
    a*=exp(-6.4*d*d)*(.043+.99*bead)*smoothstep(.18,.62,skip);
    cover=.24;
   }
   // The landing crest tears into uneven wisps before the embers cool.
   // Keep the fog batch alive a little longer than the bright core.
   if(phase6>1.5&&phase6<2.5&&m<5.5){
    float shed=smoothstep(mix(.26,.36,water6),mix(.46,.77,water6),clock6);
    float erosion=grain(vec2(u*26.+seed,3.*v-clock6*1.7));
    a*=1.-smoothstep(erosion*.58,erosion*.58+.42,shed);
   }
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
   a=min(a,1.);
   gl_FragColor=vec4(gl_FragColor.rgb*a,clamp(a*cover,0.,1.));
  }
 `,kt=mt+`
  attribute vec3 velocity6;
  attribute vec4 drop6;
  varying vec4 light6;
  void main(){
   float t=clock6-drop6.x,u=clamp(t/drop6.y,0.,1.),mode=drop6.w;
   vec3 p=position+velocity6*t;
   if(mode<.5){
    p.y-=mix(.67,3.1,water6)*t*t;
    p.xz+=vec2(sin(position.y*5.+t*8.),cos(position.x*4.+t*7.))*t*.115;
   }
   if(mode>3.5){
    p.y=max(.034,p.y-4.6*t*t);
    p.xz+=vec2(sin(11.*t+position.y),cos(9.*t+position.x))*t*.43;
   }
   if(mode>1.5&&mode<2.5)p.y=max(.04,position.y*(1.-u*u));
   vec4 mv=modelViewMatrix*vec4(form6(p),1.);
   gl_Position=projectionMatrix*mv;
   float d=drop6.z*screen6*.5*projectionMatrix[1][1]/max(.05,gl_Position.w);
   float fade=smoothstep(0.,.08,u)*(1.-smoothstep(.44,1.,u));
   light6=vec4(mode,fade*visibility6(mv)*min(1.,d*.42)*min(1.28,accent6),u,position.x*11.+position.z);
   gl_PointSize=fade>.001?clamp(d,2.,310.):1.;
  }
 `,bt=`
  uniform float water6;
  varying vec4 light6;
  void main(){
   vec2 q=gl_PointCoord*2.-1.;
   float r=length(q),m=light6.x,a=light6.y;
   if(a<.001||r>1.)discard;
   float hot=exp(-43.*r*r);
   vec3 spark=mix(vec3(1.,.27,.045),vec3(.3,.82,1.),water6);
   vec3 core=mix(vec3(1.,.88,.63),vec3(.95,1.,1.),water6);
   if(m<.5){
    float t=light6.w;vec2 axis=vec2(cos(t),sin(t));
    float dx=dot(q,axis),dy=dot(q,vec2(axis.y,-axis.x));
    hot=exp(-3.8*dx*dx-mix(66.,9.,water6)*dy*dy);
    a*=hot+.32*exp(-6.*r*r);
   }else if(m<1.5){
    vec2 t=abs(q);
    hot+=exp(-min(t.x,t.y)*94.)*pow(1.-r,1.34)*1.4;
    a*=hot+.53*exp(-10.*r*r);
   }else if(m<2.5){
    hot=exp(-26.*q.x*q.x-3.4*q.y*q.y);
    a*=hot+.27*exp(-8.*r*r);
   }else if(m>3.5){
    // Small darkening flecks fall back down while the upper wisps lift.
    hot=exp(-6.5*q.x*q.x-34.*q.y*q.y);
    a*=(hot+.18*exp(-6.*r*r))*(.73+.27*sin(light6.w+light6.z*12.));
    spark=mix(vec3(.99,.09,.018),vec3(.07,.39,.57),water6);
    core=mix(core,spark,light6.z);
   }else{
    a*=.29*exp(-5.*r*r);hot*=.35;
   }
   gl_FragColor=vec4(mix(spark,core,min(1.,hot*1.55)),1.);
   #include <colorspace_fragment>
   gl_FragColor=vec4(gl_FragColor.rgb*a,clamp(a*.21,0.,1.));
  }
 `;function Mt(o,i,s){let c=12345+o*141+i*8;const e=()=>(c=1664525*c+1013904223>>>0)/4294967296,u=[],k=[],b=[],B=[],P=[],D=[],j=[],S=[],_=[];let E=0;const G=s?.49:1;function z(n,r,a,m,t=0,l=[0,0,0]){j.push(-n[0],n[1],n[2]),S.push(-l[0],l[1],l[2]),_.push(r,a,m,t),E=Math.max(E,r+a)}function d(n,r,a,m,t,l,v=0,p=null){const M=e()*8,w=u.length/3;r=Math.max(4,Math.ceil(r*(s?.71:1)));const f=Array.from({length:r+1},(x,q)=>n(q/r));for(let x=0;x<=r;x++){const q=x/r,g=f[x],F=f[Math.max(0,x-1)],R=f[Math.min(x+1,r)],$=p?p(q,g):[R[0]-F[0],R[1]-F[1],R[2]-F[2]],Z=v*(v<0?q-1:q),it=t*(.32+.68*y(q));for(const N of[-1,1])u.push(-g[0],g[1],g[2]),k.push(-$[0],$[1],$[2]),P.push(q,N),b.push(m,it,l,M),B.push(a[0]+Z,a[1]+Z,a[2]+Z*.42,a[3]+Z*.42);const L=w+2*x;x&&D.push(L-2,L-1,L,L,L-1,L+1)}E=Math.max(E,a[3]+Math.abs(v)*.42)}function J(n,r){const a=s?31:48,m=s?8:14,t=u.length/3,l=e()*8;for(let v=0;v<=m;v++)for(let p=0;p<=a;p++){const M=p/a,w=v/m,f=n(M,w),x=t+v*(a+1)+p;u.push(-f[0],f[1],f[2]),k.push(0,0,0),P.push(M,2*w-1),b.push(5,0,1.06,l);const q=.062*w+.022*(1-M);B.push(r[0]+q,r[1]+q,r[2]+.06*w,r[3]+.06*w),p&&v&&D.push(x-a-2,x-a-1,x-1,x-1,x-a-1,x)}E=Math.max(E,r[3]+.06)}function I(n,r,a,m,t=1,l=48){d(n,l,a,0,0,t,m,r),d(n,l,a,3,o?.174:.225,t*(o?.52:.43),m),d(n,l,a,1,o?.051:.036,t*(o?1.2:.92),m);const v=e()*2;for(let p=0;p<(s?2:4);p++){const M=p%2?1:-1;d(f=>A(n(f),r(f,n(f)),M*(.55+.37*h(f*(6+p)+p*2+v)+p*.14)),l,a,p===0?1:2,p===0?.023:.018,t*(p===0?.79:.7),m)}if(!o){for(let p=0;p<(s?6:12);p++){const M=.035+.71*e(),w=.094+.15*e(),f=p%3?-1:1,x=f*(.34+.78*e()),q=.12+.53*e(),g=.1+.26*e(),F=L=>{const N=M+w*L,At=r(N,n(N)),ft=L*L;return A(A(n(N),At,x*(.34+1.18*L)),[f*g*ft,q*ft,-ft*.26])},R=L=>[g*.42*y(L),(.084+q*.19)*y(L),.113*h(C*L)];d(F,15,a,0,0,.85*t,m,R),d(F,15,a,p%4?2:1,p%4?.018:.024,.87*t,m);const $=F(.71),Z=A(F(.88),F(.56),-1),it=1.1+e()*1.22;for(let L=0;L<(s?2:4);L++){const N=a[1]+e()*(a[2]-a[1])*.92;z(A($,[e()*.14-.07,e()*.16-.08,.1*e()]),N,.14+.22*e(),.065+.077*e(),0,[Z[0]*it,Z[1]*it+.35+e()*.72,Z[2]*it])}}s||d(n,l,a,6,0,.26*t,m,p=>[.26*h(5*p),.41*y(p),.28*y(p)])}}function W(n,r,a,m,t,l=.16,v=1.2){for(let p=0;p<Math.round(r*G);p++){const M=e(),w=n(M),f=l,x=e()*K,q=A(w,[O(x)*f,(e()-.3)*f,h(x)*f]);z(q,a+e()*m,t*(.52+.48*e()),(o?.043:.075)+e()*(o?.051:.097),0,[O(x)*(.24+e()),(.1+e())*v,h(x)*(.24+e())])}}function H(n,r,a,m,t,l=1,v=0){const p=w=>V(r+(a-r)*w,n+.042*h(K*w*2),m+.032*h(C*w),v),M=Math.ceil(Math.abs(a-r)*14);d(p,M,t,1,.037,l,.035),d(p,M,t,3,.21,.43*l,.035),d(w=>A(p(w),V(r+(a-r)*w,.11*h(w*5.42),.008)),M,t,2,.021,.53*l,-.028)}function pt(n,r,a,m){d(l=>A(n,V(K*l,r,.005)),25,[a,a+.034,a+m*.36,a+m],1,.022,.76),s||d(l=>A(n,V(K*l,r*.64,.004)),21,[a-.03,a+.015,a+m*.25,a+m*.8],2,.016,.57),z(n,a-.012,.122,.22,1)}if(i===3){if(o)for(let n=0;n<3;n++){const r=t=>{const l=(t-.5)*(n===2?4.63:5.32)+n*2.06,v=.86+1.54*y(t)+.42*n;return V(l,v,(t-.6)*3.71+.32*h(6.91*t+n)+.47*(n-1))},a=t=>V((t-.5)*5.14+n*2.06,.172*y(t),.19*y(t)),m=[-.15+.042*n,.034+.05*n,.84,1.17];d(r,92,m,0,0,.79,.1,a),d(r,92,m,1,.022,.71,.09),d(r,92,m,3,.161,.32,.09);for(let t=0;t<3;t++)d(l=>A(r(l),a(l),h(l*6.17+t)*1.25),72,m,2,.011,.62,.095);W(r,89,-.11,.93,.46,.129,.54)}else{[[[.03,.02,-.13],[.86,.37,-.64],[2.48,.37,-1.14],[2.64,1.96,-.62]],[[-.04,.02,-.16],[-1.03,.24,-.19],[-1.96,1.99,-.89],[-2.68,1.17,-1.26]],[[-.16,-.21,-.09],[-1.13,-.16,-.87],[-2.61,.45,-.65],[-2.45,1.88,-.21]],[[.17,-.34,-.09],[.79,-.05,-.29],[1.41,-.08,-1.11],[2.73,.94,-.69]]].forEach((a,m)=>{const t=X(...a),l=m>=2,v=m%2?-.06:.065,p=f=>[.15*y(f)*O(4*f+m),(.21+.06*O(m+f*6.7))*y(f),.3*h(4*f+m)*y(f)],M=l?[.28+v,.4+v,.77,.986]:[-.11,.09,.79,1.064];I(t,p,M,.115,l?.51:.83,65);const w=X(t(.3),t(.59),A(t(.8),[v*9,.21,-.24]),A(t(.94),[v*4,.66,.29]));d(w,43,M,0,0,.62,.154,p),d(w,43,M,2,.014,.81,.129),W(t,64,l?.29:.02,l?.6:.82,.38,.153,1.32)});const r=a=>V(-1.81+4.65*a,1.08+1.13*a,-1.09+.94*a+.09*h(K*a),-.1);d(r,77,[.31,.454,.748,.973],1,.021,.73,.103),d(r,77,[.31,.454,.748,.973],3,.114,.63,.103),W(r,51,.37,.34,.31,.075,.79)}for(let n=0;n<(s?3:7);n++){const r=-2.78+e()*5.56,a=1.43+1.76*e(),m=-1.03+1.83*e();d(l=>V(r+l*1.83,a,.47*h(4.28*l+n)+m,-.41),34,[-.19,.081,.87,1.32],6,0,.21,.037,l=>[.1,.26*y(l),.14*h(l*C)])}for(let n=0;n<66*G;n++){const r=K*e(),a=1.4+e()*2.6;z(V(r,a,e()*3.9-1.77),-.24+e()*.93,.48+e()*.4,.067+.097*e(),n%23?0:1,[h(r)*.27,.7+1.27*e(),O(r)*.27])}}else if(!o&&i===0){const n=X([.23,.81,.29],[2.15,1.23,1.1],[3.9,1.02,3.82],[.89,2.65,4.11]);I(n,t=>[.44*y(t)*O(4*t),(.23+.21*t)*y(t),-.48*y(t)*h(5*t)],[.017,.086,.243,.354],.117,1.04,66);const a=X([.45,.99,.65],[2.9,.69,1.65],[3.14,2.63,4.93],[-.84,1.82,4.26]);I(a,t=>[.17*y(t),.25*y(t),-.31*y(t)],[.072,.127,.251,.386],.093,.51),z(n(.92),.151,.137,.69,1),W(n,57,.147,.158,.41,.17,1.56);const m=t=>V(1.86-t*3.78,3.37+.67*h(C*t),.29+.56*t+.28*h(t*C));I(m,t=>[.39*h(4*t)*y(t),.16*y(t),.35*y(t)*O(4*t)],[.371,.42,.566,.716],.124,.95,83),z(m(.92),.492,.143,.67,1),W(m,48,.493,.113,.38,.12,1.02),H(5.87,-1.69,1.69,.048,[.17,.217,.271,.406],.31),H(4.96,-2.3,2.32,.052,[.48,.55,.607,.756],.27)}else if(!o&&i===1){const n=[1.28,1.51,1.08],r=X([-2.76,.76,.91],[-1.86,1.23,1.72],[.43,1.93,1.45],n),a=X([3.56,1.19,2.17],[3.22,.51,2.08],[2.17,.58,1.43],n),m=X([.22,.94,.29],[.43,.85,.5],[.99,1.04,.89],n),t=X(r(.59),[1.23,1.72,1.25],[1.34,1.05,1.03],a(.45));d(t,51,[.174,.258,.637,.754],1,.043,1.41,.074),d(t,51,[.19,.275,.591,.74],3,.122,.6,.075),W(t,28,.29,.295,.21,.074,.46),I(r,v=>[.34*O(4*v)*y(v),.24*y(v),.36*y(v)*h(5*v)],[.116,.194,.484,.754],.094,.91,66),I(a,v=>[.22*y(v),.32*y(v),.46*O(v*5)*y(v)],[.419,.524,.69,.816],.104,1.07,66),z(n,.252,.133,.69,1),d(m,48,[.043,.143,.693,.792],7,.052,1.56,.019),W(r,32,.245,.27,.39,.158,1.21),W(a,43,.514,.145,.325,.176,1.27),z(n,.603,.188,1.17,1),z(n,.598,.215,.82,3),H(4.8,-2.41,2.37,.056,[-.024,.032,.086,.29],.41),z([.3,.91,.62],-.025,.182,.68,1)}else if(!o)H(5.3,-2.38,2.4,.046,[-.02,.082,.309,.536],.89),H(5.15,-1.76,1.04,.067,[0,.073,.248,.57],.38),H(4.61,1.06,2.74,.051,[.024,.108,.32,.576],.83),H(16,-1.57,1.66,.058,[.15,.213,.29,.61],.23),[[-.795,4.97,.93,-1.29,.47,.048],[-.69,5.25,1.81,-1.06,.7,.033],[-.44,4.94,2.43,-1.08,.83,.014],[-.314,5.18,1.38,-.37,.49,.043],[.265,5.14,3.33,.75,.99,.001],[.44,4.92,2.28,1.46,.74,.019],[.69,5.22,1.43,1.59,.57,.042]].forEach(([r,a,m,t,l,v],p)=>{const M=V(r,a,.054),w=Math.sign(r),f=g=>A(M,[t*g*g+w*.28*h(g*5.94)*y(g),.02+m*(1.22*g-.22*g*g),(.44+l*.7)*g+.26*h(C*g)+.18*h(6*g+p)*g]),x=g=>[y(g)*(.29+.21*l)*(1+.19*h(8*g+p)),.12*y(g)*w,.38*y(g)*O(4*g+p)],q=[.012+v,.072+v,.2+v,.405+.019*(p%3)];d(f,41,q,0,0,1.17*l,.067,x),d(f,41,q,3,.22,.39*l,.067),d(g=>A(f(g),x(g),.55*h(5.61*g+p)),38,q,1,.031,.92*l,.067);for(const g of[-1,1])d(R=>A(f(.14+R*.83),x(.14+R*.83),g*(.89+.64*h(R*4.1+p))),28,[.058,.134,.262,.457],2,.028,.87*l,.057);(p===2||p===4)&&z(M,.066,.32,.48+.17*e(),1),W(f,22,.081,.18,.61,.191,2.19);for(let g=0;g<Math.round(17*G);g++){const F=.31+.62*e(),R=A(f(F),x(F),e()*1.62-.81);z(R,.162+.172*e(),.29+.27*e(),.052+.09*e(),4,[w*(.31+1.17*e()),.24+1.89*e(),-.4+e()])}s||d(F=>A(f(F),[w*F*.41,.24*F,F*.43]),23,[.08,.18,.31,.72],6,0,.28,.092,F=>[.44*y(F),.11,.39*y(F)])}),W(r=>V(-1.82+r*3.64,5.27,.12),78,.05,.148,.71,.18,1.7);else if(i===0){for(let n=0;n<3;n++){const r=n*K/3+.67,a=t=>{const l=(3.74-n*.29)*Math.pow(1-t,1.82)+.04,v=r+1.85*t+4.32*t*t;return A([.48,.027,2.52],V(v,l,.39*t+(.93-.25*n)*h(C*t)*(1-t)))};I(a,t=>{const l=r+1.85*t+4.32*t*t;return V(l,.25*y(t),(.13+.09*O(7*t+n))*y(t))},[-.036,.053,.256,.47],.077,.9,76),W(a,54,.024,.16,.31,.13,.97),pt(a(0),.34,.014,.235)}z([.48,.441,2.52],-.02,.49,.78,1),z([.48,.441,2.52],.29,.243,.49,3),z([-.54,1.54,.02],-.053,.279,.82,1),H(4.96,-1.66,1.86,.049,[-.03,.033,.078,.17],.29)}else if(i===1){const n=t=>[3.79*h((t-.5)*C)+.57*(t-.5),.065+2.84*h(C*t)**.79,.65+3.97*h(C*t)+1.23*(t-.5)],r=t=>A(n(t),[.27*h(K*t),.18*h(C*t)*h(9*t),-.59*O(7.64*t)]),a=t=>[.28*O(C*t),.28*h(C*t),.31*O(9*t)];I(n,a,[.016,.096,.51,.768],.09,.65,83),I(r,t=>a(t).map(l=>l*.83),[.039,.125,.46,.728],-.09,.47,74),W(n,93,.1,.42,.26,.16,.72);const m=[.089,.172,.205,.344,.421,.586,.701,.737,.853,.886];for(let t=0;t<(s?46:103);t++){const l=t%4?m[t%m.length]+(e()+e()-1)*.055:.058+.89*e(),v=A(n(l),[.11*(e()-.5),-.038,.61*(e()-.5)]),p=.065+e()*.482,M=.12+.2*v[1]/2.88,w=p+M,f=[v[0]-.04-.09*e(),.054,v[2]+.067*e()],x=e()*.41,q=.31+e()*(.68-x);d(F=>ut(v,f,x+F*q),12,[p-.035,p+.008,p+.113,p+.205],4,.013+.013*e(),.38+.74*e(),.126),z(v,p,M,.086+.104*e(),2,[-.22,0,.076]),!s&&t%3!==1&&z(v,p+.052,M*.92,.082+.086*e(),2,[-.23,0,.071]),t%3===0&&pt(f,.111+.2*e(),w-.013,.13+.096*e())}for(let t=0;t<13;t++){const l=V(t*2.39,1.26+1.74*e(),.052,1.63);pt(l,.19+.18*e(),.124+.292*e(),.35)}H(6.5,-1.94,1.9,.053,[-.033,.059,.11,.287],.33)}else{for(const[a,m,t,l]of[[3.2,-2.78,2.09,.56],[5.88,-2.19,2.84,.66]]){const v=M=>{const w=m+(t-m)*M;return V(w,a+.32*h(K*M),.092+.36*(1+O(w))+.16*h(4*w))};I(v,M=>{const w=m+(t-m)*M;return V(w,.43+.29*h(5*M),.17+.16*O(w))},[-.031,.109,.336,.82],.085,l,95),H(a,m+.2,t+.22,.064,[.024,.131,.431,.946],.39),W(v,88,.054,.29,.47,.17,1.5)}const n=a=>V(-2.34+a*8.82,1.28+4.25*a,.083+.34*a+.34*h(C*a)**2+.24*O(8*a));I(n,a=>V(-2.34+a*8.82,.36*y(a),.175*y(a)),[.009,.112,.363,.865],.113,.51,139),W(n,93,.011,.42,.42,.123,.91);for(let a=0;a<3;a++){const m=[-.516,.165,.904][a],t=[.99,2.74,1.42][a],l=[1.45,1.17,.91][a],v=(f,x)=>{const q=Math.pow(Math.max(0,h(C*f)),[.82,1.43,1.1][a])*([1.57,1.43,.72][a]+[-.96,-.85,.39][a]*f),g=.68*h(13*f+a)+.32*h(31*f+a*2.7),F=m+l*(f-.45)-[.43,.31,.52][a]*q*x*x+.041*h(K*f+a)*x,R=[3.41,4.46,5.22][a]+1.21*f+(1.22*h(x*2.83)+.18*x+.13*x*g)*q,$=[.14,.32,.27][a]*q*Math.max(0,(x-.8)*5)**2;return V(F,R,.074+x*(.23+t*q)+.13*h(9*f+a)*h(C*x)+g*.21*x*x-$)},p=[0,.026,.096][a],M=[.002+p,.097+p,.252+p,.64+p];J(v,M);const w=f=>v(f,1);for(const[f,x]of[[.069,.247],[.264,.42],[.475,.61],[.689,.932]])d(g=>w(f+(x-f)*g),17,M,1,.024,.81,.062);W(w,63,.083,.244,.53,.109,1.52);for(let f=0;f<(s?4:8);f++){const x=.076+f*.102+e()*.028,q=g=>A(v(x+g*.136,.82+.17*h(C*g)),[-.16*g,.12*h(C*g),-.31*g]);d(q,19,[.069,.151,.273,.513],1,.018,.84,.07),W(q,7,.142,.152,.37,.105,.68)}d(f=>A(w(f),[.18,-.1,.24]),43,[.087,.21,.33,.79],6,0,.31,.036,f=>[.17,.39*y(f),.2])}H(16,-1.81,1.97,.065,[.17,.236,.315,.639],.23),d(a=>V(a*6.91,1.1*a,.092+.21*y(a)),45,[.032,.117,.44,.89],1,.026,.8,.028),z([0,.12,.049],-.018,.32,.83,1)}function xt(n){const r=new T.BufferGeometry;for(const[a,m,t]of n)r.setAttribute(a,new T.Float32BufferAttribute(m,t));return r}const gt=xt([["position",u,3],["axis6",k,3],["uv",P,2],["timing6",B,4],["stroke6",b,4]]);gt.setIndex(D);const _t=xt([["position",j,3],["velocity6",S,3],["drop6",_,4]]);return{sheet:gt,point:_t,until:E}}function zt(){const o=new T.Vector4,i={clock6:{value:0},water6:{value:0},phase6:{value:0},screen6:{value:1},accent6:{value:1},actor6:{value:new T.Vector3},target6:{value:new T.Vector3},wrist6:{value:new T.Vector3}},s={uniforms:i,transparent:!0,depthWrite:!1,depthTest:!0,side:T.DoubleSide,toneMapped:!1,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation},c=new T.ShaderMaterial({...s,vertexShader:wt,fragmentShader:yt}),e=new T.ShaderMaterial({...s,vertexShader:kt,fragmentShader:bt});return c.forceSinglePass=!0,{silk:c,spray:e,uniforms:i,viewport:u=>{u.getCurrentViewport(o),i.screen6.value=o.w}}}function Tt(o,i,s,c){if(!(o!==0&&o!==1||![0,1,2].includes(i)||!s||!c))return ht(o,i,s,c)}function ht(o,i,s,c){if(!Number.isFinite(s.x+s.y+s.z+c.x+c.z))return;const e=graphics.tier==="low",u=o+":"+i+":"+e;et.has(u)||et.set(u,Mt(o,i,e)),Q.length===2&&st(0);const k=et.get(u),b=new T.Group,B=at.pop()||zt(),{uniforms:P,silk:D,spray:j}=B;P.clock6.value=0,P.water6.value=o,P.phase6.value=i,P.accent6.value=1;const S=new T.Mesh(k.sheet,D),_=new T.Points(k.point,j);b.name="六式 · "+[["焚风","折返焰","赤昼","燕翎"],["回流","雨幕","潮生","水绸"]][o][i],S.name="织光",_.name="飞沫",S.renderOrder=5,_.renderOrder=6,S.frustumCulled=_.frustumCulled=!1,S.onBeforeRender=_.onBeforeRender=B.viewport,b.position.copy(s),b.rotation.y=Math.atan2(c.x,c.z),b.add(S,_),scene.add(b);const E=typeof party<"u"?party[o]?.bearing?.target:null,G={root:b,pass:B,uniforms:P,origin:s,target:E,follow:!o&&!i,until:k.until,hero:o,kind:i};if(i<2&&!e){const z=G.echo=B.echo??=vt(o);z.name="潮痕 · 余照",z.position.set(0,.022,1.1),z.scale.setScalar(.79),z.material.uniforms.tide.value=o,b.add(z)}return Q.push(G),ct(G,0),b}const qt=[[[.205,.545],[0,.29,.665],[.19]],[[.2],[.12,.44],[.24]]],nt=(o,i,s)=>Math.exp(-(((o-i)/s)**2));function ct(o,i){const{root:s,uniforms:c,origin:e,follow:u,hero:k,kind:b,echo:B}=o,P=c.clock6.value+=i;if(u&&P<=.292&&s.position.copy(e),b===1&&!k&&P<.66&&s.position.lerp(e,1-Math.exp(-i*10)),b===1&&!k){const j=party[k]?.j["palm-1"];j&&s.worldToLocal(j.getWorldPosition(c.wrist6.value))}if(b<3){let j=0;for(const _ of qt[k][b])j+=nt(P,_,b===2?.087:.067);const S=b===2?1-U((P-(k?.35:.31))/(k?.75:.59)):1;if(c.accent6.value=(.79+.56*j)*S,B){const _=B.material.uniforms;_.gain.value=(.21+.84*j)*(1-U((P-.42*o.until)/(.58*o.until))),_.impact.value=.035+(b?.72:.58)*U(P/(b?.87:.71)),_.waveTime.value=P}b<2&&j>.045&&j*4.9>emberLight.intensity&&(emberLight.color.set(k?6999807:16740681),emberLight.position.set(.79*O(8*P),.72+.46*j,1.43).applyQuaternion(s.quaternion).add(s.position),emberLight.intensity=j*4.9)}c.actor6.value.copy(e),c.actor6.value.y+=1.49;const D=typeof lockOn<"u"&&lockOn?.hp>0?lockOn:o.target?.hp>0?o.target:null;return c.target6.value.copy(D?.p||e),c.target6.value.y+=.93,P>=o.until}function st(o){const[i]=Q.splice(o,1);i.echo?.removeFromParent(),i.root.removeFromParent(),at.push(i.pass)}let Y=null,tt=null;function rt(o=!1){let i=0;if(!o&&!Y)for(const s of Q){if(s.kind>=2)continue;const c=s.uniforms.clock6.value,e=Math.min(s.kind?.9:.78,s.until/1.07);i=Math.max(i,U(c/.14)*(1-U((c-e*.61)/(e*.46))))}if(!i){tt&&ot(tt,0),tt=null;return}if(!tt){const s=[],c=[],e=skyMaterial.uniforms,u=(k,b)=>{k?.isColor&&s.push([k,k.clone(),new T.Color(b)])};u(e.mist.value,5333360),u(e.high.value,8487572),u(e.zenith.value,2372689),u(scene.fog?.color,5398899),typeof pool<"u"&&u(pool.uniforms.horizon.value,3689569);for(const[k,b]of[[sun,.51],[hemi,.68]])c.push([k,"intensity",k.intensity,k.intensity*b]);tt={tones:s,values:c}}ot(tt,.74*i)}const U=o=>(o=Math.max(0,Math.min(1,o)),o*o*(3-2*o));function vt(o){const i=new T.PlaneGeometry(12,12),s=new T.ShaderMaterial({uniforms:{waveTime:{value:0},tide:{value:o},impact:{value:0},gain:{value:1}},transparent:!0,depthWrite:!1,depthTest:!0,toneMapped:!1,blending:T.AdditiveBlending,vertexShader:`
    varying vec2 plane;
    void main(){plane=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
   `,fragmentShader:`
    varying vec2 plane;uniform float waveTime,impact,tide,gain;
    float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*vec3(.1099,.1031,.0973));a+=dot(a,a.yxz+31.71);return fract((a.x+a.y)*a.z);}
    float current(vec2 p){
     vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
     return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
    }
    void main(){
     vec2 pos=plane;
     float r=length(pos),t=waveTime;
     if(r>5.9)discard;
     // Broad, continuous ripples warp the thin reflections. Fade unresolved
     // high frequencies instead of quantising wet ground into square cells.
     float swash=current(pos*vec2(1.58,4.3)+vec2(.15*t,-.63*t));
     vec2 wake=pos+vec2(.135,.043)*(swash-.5);
     float streaks=current(wake*vec2(4.,24.)+vec2(.24*t,1.33*t));
     float detail=1.-smoothstep(.016,.057,fwidth(pos.y));
     float chips=mix(.47,current(wake*vec2(12.,53.)+vec2(-.25*t,1.7*t)),detail);
     float broken=.27+smoothstep(.24,.79,.46*chips+.54*streaks)*.98;
     float wink=.85+.15*sin(swash*11.+t*6.);
     float band=abs(length(wake)-.61-.13*sin(t*8.)-impact*4.29);
     float rad=atan(pos.y,pos.x);
     float edge=exp(-band*13.)*(.58+.42*sin(5.*rad-t*6.));
     float fall=exp(-r*r*.65);
     float drape=abs(wake.x+(.38+swash*.4)*(streaks-.5));
     float pool=exp(-2.2*abs(drape-1.11-.47*impact)) *exp(-.29*pos.y*pos.y);
     float stream=exp(-6.9*abs(drape-.61-.13*sin(t*5.)))*exp(-.31*pos.y*pos.y);
     float lum=(pool*.39+stream*.24+fall*.32+edge*.8)*broken*wink;
     vec3 col=mix(vec3(1.,.16,.091),vec3(.17,.72,.91),tide);
     col=mix(col,vec3(1.,.93,.84),min(.72,lum*.69));
     gl_FragColor=vec4(col,min(.8,lum*gain)*(1.-smoothstep(4.7,5.91,r)));
     #include <colorspace_fragment>
    }
   `}),c=new T.Mesh(i,s);return c.rotation.x=-C*.5,c.renderOrder=3,c.name="湿石 · 溅光",c}function St(o,i,s){if(i!==0&&i!==1)return!1;rt(!0),Y&&lt(),o.set=[],o.contact=[],o.hiddenSet=[],o.shadow=sun.castShadow,o.oldBG=scene.background;const c=ht(i,3,s.root.position,new T.Vector3(0,0,1)),e=Q.find(d=>d.root===c),u=vt(i),k=s.root.position.clone(),b=new T.Vector3;u.position.copy(k),u.position.y=.032,scene.add(u);const B=[],P=[],D=skyMaterial.uniforms,j=districtCache[roomStyle],S=(d,J)=>{d?.isColor&&B.push([d,d.clone(),new T.Color(J)])},_=(d,J,I)=>{d&&Number.isFinite(d[J])&&P.push([d,J,d[J],I])};S(D.mist.value,i?1458258:3425105),S(D.high.value,i?9159894:10192e3),S(D.zenith.value,528678),typeof pool<"u"&&(S(pool.uniforms.horizon.value,i?1390407:2766660),S(pool.uniforms.tint.value,i?665139:1384238)),typeof reedsMaterial<"u"&&S(reedsMaterial.color,i?6984606:9669764),S(scene.fog?.color,i?1786195:3687252),S(sun.color,9613257),S(hemi.color,11323876),S(hemi.groundColor,7362147),S(rim.color,i?9170943:16755840),S(grazelight.color,i?6351871:16737077),S(j?.wall?.color,i?4749188:7890021),S(j?.floor?.color,8623526),_(sun,"intensity",.53),_(hemi,"intensity",.51),_(rim,"intensity",1.77),_(j?.floor,"roughness",.31),_(j?.floor,"emissiveIntensity",.045),_(j?.floor,"metalness",.24);const E=grazelight.position.clone(),G=grazelight.intensity,z=Y={f:o,hero:i,root:c,cue:e,wet:u,origin:k,vec:b,tones:B,values:P,oldLight:E,oldPower:G,elapsed:-1,amount:0};return o.dawn=z,dt(o,s,s.j.head.getWorldPosition(b),0),!0}function ot(o,i){o.amount=i;for(const[s,c,e]of o.tones)s.copy(c).lerp(e,i);for(const[s,c,e,u]of o.values)s[c]=e+(u-e)*i}function dt(o,i,s,c){const e=o.dawn;if(!e||e!==Y||e.elapsed>=0)return;const{root:u,cue:k,wet:b,vec:B,hero:P}=e;if(c=Math.max(0,Math.min(1,c)),k.uniforms.clock6.value=c,k.uniforms.actor6.value.copy(s),k.uniforms.actor6.value.y+=.093,k.uniforms.target6.value.copy(s),k.uniforms.target6.value.y-=.27,i.j.chest.getWorldPosition(u.position),u.position.y+=.105,u.rotation.y=i.root.rotation.y,!P){const G=o.camera.position.x-u.position.x,z=o.camera.position.z-u.position.z,d=Math.atan2(G,z),J=i.root.rotation.y-d;G*G+z*z>.01&&(u.rotation.y=d+.24*h(J)-.12*h(C*c*2))}const D=U((c-.1)/.56),j=U((c-.79)/.21),S=.65+.43*D-.24*j;u.scale.set(S,S*(.96+.073*h(10*c)),S),ot(e,.53+.47*U(c/.14));const _=B.set(.64+.34*O(8*c),.37+.43*h(c*3.1),-.78);_.applyAxisAngle(T.Object3D.DEFAULT_UP,i.root.rotation.y).add(u.position),grazelight.position.copy(_),grazelight.intensity=(P?3.3:3.1)+D*1.67+j*2.34,o.key.intensity=1.36+.38*(1-D)+.37*nt(c,.298,.093),k.uniforms.accent6.value=(.66+.41*D)*(1-.49*j);const E=b.material.uniforms;E.waveTime.value=c*1.66,E.gain.value=.87+.28*h(C*c)+j*.74,E.impact.value=.25*h(C*c),b.rotation.z=Math.atan2(o.camera.position.x-e.origin.x,o.camera.position.z-e.origin.z)}function jt(o){const i=o.dawn;!i||i!==Y||i.elapsed>=0||(i.elapsed=0,i.release=i.amount,i.source=grazelight.position.clone(),i.wet.position.copy(i.origin),i.wet.position.y=.032,i.hero&&(i.root.rotation.y=o.rot),i.cue.uniforms.clock6.value=1.005,ct(i.cue,0),i.root.position.y=Math.min(1.49,i.root.position.y),i.wet.material.uniforms.impact.value=0)}function lt(){const o=Y;if(!o)return;ot(o,0),grazelight.position.copy(o.oldLight),grazelight.intensity=o.oldPower,o.wet.removeFromParent(),o.wet.geometry.dispose(),o.wet.material.dispose();const i=Q.indexOf(o.cue);i!==-1&&st(i),o.f.dawn=null,Y=null}function Pt(o){const i=Y;if(!i||i.elapsed<0)return;const s=i.elapsed+=o,c=i.hero?1.1:.9;if(s>=c){lt();return}const e=nt(s,i.hero?.24:.19,.082),u=1-U((s-.11)/(c-.11));ot(i,i.release*u);const k=i.wet.material.uniforms;k.waveTime.value=1.66+s,k.gain.value=(1.19+.92*e)*u,k.impact.value=1-(1-Math.min(1,s/.41))**2,grazelight.position.copy(i.source),grazelight.position.y=Math.max(.49,i.source.y-s*2.2);const b=(5.08+5.34*e)*u;s>c-.35&&grazelight.position.lerp(i.oldLight,U((s-c+.35)/.35)),grazelight.intensity=b+i.oldPower*U((s-c+.25)/.25)}function Ft(o){if(!(!Number.isFinite(o)||o<=0)){Pt(o);for(let i=Q.length-1;i>=0;i--)ct(Q[i],o)&&st(i);rt()}}function Ct(){for(rt(!0),lt();Q.length;)st(0);for(const o of at)o.silk.dispose(),o.spray.dispose(),o.echo?.geometry.dispose(),o.echo?.material.dispose();at.length=0;for(const o of et.values())o.sheet.dispose(),o.point.dispose();et.clear()}return Object.freeze({play:Tt,tick:Ft,clear:Ct,stage:St,frame:dt,finish:jt})})();
