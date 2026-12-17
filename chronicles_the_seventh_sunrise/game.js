'use strict'
const $=q=>document.querySelector(q),screenUI=$('#screen'),ui=$('#ui'),overlay=$('#overlay'),seal='<svg class="seal" viewBox="0 0 100 100"><use href="#seal"/></svg>',slot='sunrail.chapter.v1'
let save
try{save=JSON.parse(JourneyAccount.read(slot))}catch{}
const fresh=()=>({cash:520,ore:4,level:[1,1,1],xp:[0,0,0],chapter:0,step:0,choices:[],kit:[[],[],[]],bag:[],jobs:{},stats:[0,0,0,0,0,0],history:[],seen:false})
let S=save||fresh(),state='title',panel='',prev='',t=0,toastTime,hero=0,run=null,party=[],player,things=[],foes=[],fx=[],key={},near=null,interact=null,tab=0,chosen=0,depth=0,route=0,passed=false,wave=0,spawning=0,pulses=[],dash=0,guard=0,inv=0,swCD=0,parCD=0,counter=0,stun=0,hitstop=0,anim=0,chain=0,comboCD=0,shake=0,aim=V(),cam=V(),face=V(0,0,-1),talkNext,returnPage,dirty=true,shield=0,log=0,trial=false,branch=0,albumPage=0
const ch=()=>chapters[Math.min(5,S.chapter)],num=i=>String(i).padStart(2,'0'),names=['常规','危境','无光'],rank=[1,4,8],colors=crew.map(a=>a.color),attr=i=>'<b style="color:'+colors[i]+'">'+crew[i].el+'</b>',money=()=>S.cash+' 券　'+S.ore+' 铜晶',pos=(x,z)=>V(x,0,z),dist=(a,b)=>a.distanceTo(b)
function readJourney(){
 if(!JourneyAccount.logged())return
 S=JSON.parse(JourneyAccount.read(slot)||'null')||fresh()
 Coach.restore()
}
function persist(){if(rehearsal)return;try{JourneyAccount.write(slot,JSON.stringify(S))}catch{toast('当前浏览器不支持本地存档')}}
function toast(s){let a=$('#toast');a.innerText=s;a.className='show';clearTimeout(toastTime);toastTime=setTimeout(()=>a.className='',2340)}
const btn=(s,fn,cls='ghost',disable=false)=>'<button '+(disable?'disabled ':'')+'class="'+cls+'" onclick="'+fn+'">'+s+'</button>'
const pic=i=>portrait(i)
function port(i){
 if(i<0)return ''
 if(i>=12)return portrait(i-12,true)
 return '<div class="npcpic" style="--url:url('+(i<6?'station':'shoal')+'.webp);--x:'+(i%3*50)+'%;--y:'+(i%6>2?100:0)+'%"></div>'
}
function stop(){resetLens();viewRig.stride=null;viewRig.travel=null;resetPointer();key={};talkNext=null; }
function show(type,html){Soundstage.silence();if(type)Response11.clear(type!=='title'&&type!=='ultimate');if(type){clearTimeout(toastTime);$('#toast').className=''}if(type&&type!=="ultimate")document.body.classList.remove("clean-view");stop();panel=type;screenUI.innerHTML=html;ui.style.display=type?'none':'';overlay.style.display=type?'none':'';dirty=true;ViewLock.sync()}
function closeUI(){if(state=='title')title();else show('','')}
function modal(type,title,body,back='closeUI()',caption='SUNRAIL   /   浮灯港'){
 show(type,'<div class="veil"><div class="panel"><div class="head"><div><small>'+caption+'</small><h2>'+title+'</h2></div>'+(back?btn('×',back,'circle'):'')+'</div>'+body+'</div></div>')
}
function full(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>toast('请用浏览器全屏'))}
function title(){
 state='title';show('title','<div class="title"><div class="corner">'+seal+' 浮灯港邮务局</div><div class="actions">'+btn(JourneyAccount.logged()?'我的账号':JourneyAccount.online()?'邮箱登录':'本机存档','JourneyAccount.open()','account-link')+btn('⛶','full()','circle')+btn('声音','Soundstage.menu()','ghost')+btn('?','help()','circle')+'</div><div class="menu"><div class="logo">'+seal+'</div><h1>浮灯纪行</h1><div class="sub">第七次日出<span>S U N R A I L</span></div>'+btn((S.seen?'继续旅程':JourneyAccount.logged()?'启程':'免登录启程')+'<span>⟶</span>','start()','primary')+btn(Coach.label()+'<small>4 课实操　/　F1</small>','Coach.open()','school-link')+'<div class="links">'+btn('实战试演','chooseDemo()','')+btn('队员档案','squad()','')+(S.seen?btn('重新开始','resetAsk()',''):'')+'</div></div><div class="bottom"><span>CH. 01　 /　 浮灯港的来信</span><span>ENTER　进入游戏　　◆　　<b data-journey-status>'+JourneyAccount.summary()+'</b></span></div>'+Array.from({length:35},()=>'<i class="ember" style="left:'+rand(1,97)+'%;top:'+rand(30,116)+'%;animation-duration:'+rand(4,10)+'s;animation-delay:-'+rand(0,10)+'s"></i>').join('')+'</div>')
}

function resetAsk(){modal('reset','重启旅程','<p>将清空当前旅程的任务、等级和仓库记录。</p><hr>'+btn('保留进度','title()')+' '+btn('清空并启程','S=fresh();start()','primary'))}
function help(){Coach.open()}
function talk(i,lines,done,art=false,options=null){
 const words=lines.split('|');let at=0
 function render(){
 const choice=options&&at===words.length-1
 StoryCut.talk(i,words,at,art,choice?options:null)
 talkNext=j=>{if(choice&&j==null)return;if(++at>=words.length){show('','');done(j)}else render()}
 if(!choice)screenUI.querySelector('.talk').onclick=()=>talkNext()
 }
 render()
}
function start(){
 const first=!S.seen;S.seen=true;persist();town()
 if(first)reel(-1,()=>talk(-1,'七年前，最后一班列车沉入云海。第二天清晨，人们把它的日轮吊上了塔顶。浮灯港从此再也没有夜晚。|今天，一封从海底寄出的信落进了你的信箱。|穗：邮务局，投递员零七号。收件人是……我？|沿金色标记找到陶站长。使用 WASD 移动，靠近后按 F 交谈。',()=>toast('WASD 移动　·　F 交谈　·　R 地图'),true))
}

const gearNames=[['赤铜回路','驱动 · 攻击',5],['钟壳护符','护具 · 生命',32],['潮汐棱镜','信盘 · 蓄能',3],['逆风飞轮','信盘 · 速度',.55],['昏星印','驱动 · 攻击',9],['捕光衣','护具 · 生命',55],['日蚀光刃','武器 · 攻击',7],['星桥音叉','武器 · 攻击',11]]
const makeGear=(id,q=1)=>({id,q,life:100}),place=id=>[0,1,2,2,0,1,3,3][id],bonus=o=>+(gearNames[o.id][2]*(1+(o.q-1)*.55)).toFixed(2),label=o=>['','素','精','耀'][o.q]+' · '+gearNames[o.id][0],price=id=>[120,100,110,115,240,210,170,310][id]
function value(i,id){return S.kit[i].filter(o=>o&&o.id==id&&o.life>0).reduce((n,o)=>n+bonus(o),0)}
const maxHP=i=>Math.round(crew[i].hp+(S.level[i]-1)*13+value(i,1)+value(i,5)+(i===1?18*talent(1,2):i===2?24*talent(2,1):0)),power=i=>crew[i].atk+2*(S.level[i]-1)+value(i,0)+value(i,4)+value(i,6)+value(i,7)+(i===0?3*talent(0,0):i===2?4*talent(2,2):0)
function squad(i=tab){openRoster(i)}
function unwear(j){S.bag.push(S.kit[tab][j]);S.kit[tab][j]=null;persist();openRoster(tab,2)}
function lead(i){swCD=0;swap(i);closeUI()}
function shop(pg=0){
 chosen=pg;let h='<div class="split"><div class="row">'+['仓库','商店','制作'].map((w,i)=>btn(w,'shop('+i+')',i==pg?'btn':'ghost')).join('')+'</div><b>'+money()+'</b></div><hr>'
 if(pg==0)h+='<div class="row">装配给 '+crew.map((a,j)=>btn(a.name,'tab='+j+';shop()',tab==j?'btn':'ghost')).join('')+btn('查看已装备','openRoster(tab,2)')+'</div>'
 let list=pg?gearNames.map((n,i)=>makeGear(i,pg==2?2:1)):S.bag
 h+=list.map((o,i)=>'<div class="item split"><span><b class="gear-q'+o.q+'">'+label(o)+'</b>　'+gearNames[o.id][1]+' +'+bonus(o)+(pg?'':'　耐久 '+o.life)+'</span><div class="row">'+(pg?btn(pg==1?price(i)+' 券购买':Math.round(price(i)*.6)+' 券 + 3 晶','trade('+i+',"buy")'.replaceAll('"',"'")):btn('装备','trade('+i+',1)','btn',o.life<=0)+btn('修 '+Math.ceil((100-o.life)*.63)+' 券','trade('+i+',2)','ghost',o.life==100)+btn('售 '+sale(o)+' 券','trade('+i+',3)'))+'</div></div>').join('')||'<div class="item">仓库暂时为空。去商店选购，或通过出勤带回装备。</div>'
 modal('shop','整备工坊',h+'<p>每位队员有四个槽位，同槽自动替换。耐久归零后加成失效，卸下可修理。出勤阵亡会丢失已穿戴装备。</p>')
}

function sale(o){return Math.round(price(o.id)*(.12+.32*o.life/100)*o.q)}
function trade(i,op){
 let o=S.bag[i]
 if(chosen){
  let cost=chosen==2?Math.round(price(i)*.6):price(i)
  if(S.cash<cost||chosen==2&&S.ore<3)return toast('券或铜晶不足')
  S.cash-=cost;if(chosen==2)S.ore-=3;S.bag.push(makeGear(i,chosen));toast('已入库 · '+gearNames[i][0])
 }else if(op==1){
  if(!o||o.life<=0)return toast('装备已损坏，请先修理')
  let j=place(o.id),old=S.kit[tab][j];S.kit[tab][j]=o;S.bag.splice(i,1);if(old)S.bag.push(old);toast(crew[tab].name+' 已装备 '+label(o))
 }else if(op==2){let cost=Math.ceil((100-o.life)*.63);if(S.cash<cost)return toast('券不足');S.cash-=cost;o.life=100}
 else{S.cash+=sale(o);S.bag.splice(i,1)}
 persist();shop(chosen)
}
function job(i){
 let [n,d,goal,badge]=inquiries[i],done=S.stats[i]>=[1,3,5,12,2,10][i],s=S.jobs[i]
 modal('job',residents[i],'<div class="row">'+port(i)+'<div><small>'+duties[i]+'</small><h3>'+n+'</h3><p>'+d+'</p></div></div><div class="item">'+goal+'　·　进度 '+S.stats[i]+' / '+[1,3,5,12,2,10][i]+'<p>报酬 150 券，2 铜晶，纪念章「'+badge+'」</p></div>'+btn(!s?'接取委托':s==2?'已领取纪念章':done?'完成委托':'进行中','jobAct('+i+')','btn',s==2||s==1&&!done))
 Soundstage.say(residents[i],d)
}
function jobAct(i){if(S.jobs[i]){S.cash+=150;S.ore+=2;toast('委托完成 · '+inquiries[i][3])}else toast('已接取 · '+inquiries[i][0]);S.jobs[i]=(S.jobs[i]||0)+1;persist();closeUI()}
function citizen(i){
 if(deliver(i))return
 if(S.chapter<6&&S.step<2&&i==ch()[2+S.step]){
  let lines=ch()[6+S.step]
  if(S.step==0&&S.chapter>0)lines=['','小日的画在信袋里沙沙作响。|小日捎来口信：那张画已经装进防水盒。','瓶子里的声音传遍了港口。|盐田里的种子抽出了第一片叶子。','港里的人听了一夜录音。|家属们在报务室前点起了灯。','停灯预案贴上了街角。|预案上多出了一趟车的空位。','弦音把逛街的店名写满了掌心。|弦音在广播里反复练习着开场白。'][S.chapter].split('|')[S.choices[S.chapter-1]]+'|'+lines
  sceneDialogue(i,lines,()=>{S.step++;persist();dirty=true;toast(S.step==1?'寻找 '+residents[ch()[3]]:'前往红色电车 · F 出勤')})
 }else job(i)
}
function prep(){
 let h='<div class="item"><small>旅程 '+num(Math.min(S.chapter+1,6))+' / 06</small><h3>'+ch()[0]+' · '+ch()[1]+'</h3><p>'+ch()[6].split('|')[0]+'</p></div>'
 if(S.step<2&&S.chapter<6)h+='<p>主线未就绪。先与 '+residents[ch()[2+S.step]]+' 交谈。也可进行不推进剧情的自由探索。</p>'
 h+=names.map((n,i)=>btn(n+'　 Lv.'+rank[i]+'　　 '+['标准预警　/　基础收益','伤害增强　/　收益 ×1.5','强敌快攻 · 保留闪光　/　收益 ×2'][i]+(Math.min(...S.level)<rank[i]?'　· 等级不足':'　　→'),'depart('+i+')','option',Math.min(...S.level)<rank[i])).join('')
 modal('prep',S.step==2&&S.chapter<6?'主线出勤':'自由探索',h+'<hr><p>全队达到指定等级可进入。共三站，第二站选择岔路。成功撤离才可带回物资，阵亡损失穿戴装备。途中关闭游戏恢复至出勤前。</p>'+btn('出发前整备','shop()'))
}

function cleanup(){
 Response11.clear()
 particleClear();Spell6.clear()
 resetPointer();streak=streakLife=0;cueList=[];emberLight.intensity=0
 opening=assist=lockOn=replyTo=null
 for(let a of party){a.mixer.stopAllAction();clearGroup(a.root)}
 for(let o of things)clearGroup(o.root)
 for(let e of foes)clearGroup(e.root)
 for(let f of pulses)f.root.removeFromParent()
 zones=[];zDelay=5
 for(let o of fx)disposeFX(o)
 things=[];foes=[];fx=[];pulses=[];party=[];near=null;passed=false;spawning=0
}
function spawnParty(x,z){
 party=crew.map((h,i)=>actor(i));party.forEach((p,i)=>{p.root.visible=i==hero;p.root.scale.setScalar(1.22)})
 player=party[hero].root;player.position.set(x,.02,z);cam.copy(player.position);cam.z-=run?1:1.66;cameraRig();face.set(0,0,-1);player.rotation.y=PI;pose(party[hero],t)
 dash=guard=stun=parCD=swCD=counter=anim=comboCD=shake=hitstop=0;inv=.8;dirty=true;closeUI()
}
function add(kind,x,z,title,id=0){
 let root=grp(scene,x,0,z),q=grp(root),npc=kind=='npc',o={kind,root,p:root.position,title,id};things.push(o)
 if(npc){
  if(id==7){let m=drone(0,ivory);root.add(m);o.bot=m}
  else{
   const who=['captain','clerk','smith','officer','elder','runner','doctor','','diver','officer','captain','clerk'][id]
   o.figure=prop(root,who,0,0,[1.98,1.82,2.08,1.91,1.73,1.87,1.9,1,2.09,1.93,1.96,1.86][id],x>0?-.64:.64)
   contact(root,0,0,1.16,.84)
  }
 }else if(kind=='work'||kind=='news'||kind=='train'){
  contact(root,0,0,1.26,.73)
 }else if(kind=='case'){
  prop(root,'cache',0,0,1.09,-.18);contact(root,0,0,1.98,1.26);glow(root,0,1,0,1.16)
 }else if(kind=='loot'){
  ball(q,0xffd975,0,.482,0,.14,.32,.14,false);ring(q,gold,0,.112,0,.398,.029);batch(q);glow(root,0,.54,0,.88)
 }else{
  let col=kind=='escape'?0xffad56:0x79fff3
  ring(q,col,0,.064,0,1.034,.026)
  for(let s of [-1,1]){cyl(q,metal,s,.758,0,.093,1.504,8);ball(q,col,s,1.61,0,.123,.195,.123,false)}
  batch(q)
 }
 return o
}
function remove(o){clearGroup(o.root);things=things.filter(v=>v!=o);near=null;dirty=true}
function town(){
 cleanup();run=null;state='town';build(0,0);spawnParty(0,-.64)
 citizens.forEach(([x,z],i)=>add('npc',x,z,residents[i],i));add('train',.1,-5.943,'出发站台');add('work',-7.32,-.86,'整备工坊');add('news',7.39,-.86,'来信亭')
}
function depart(d){
 if(!Number.isInteger(d)||d<0||d>=rank.length||Math.min(...S.level)<rank[d])return toast('全队等级不足')
 run={d,story:S.step==2&&S.chapter<6,cash:0,ore:0,stash:[],members:crew.map((h,i)=>({hp:maxHP(i),cd:0,en:30+(i===0?8*talent(0,2):0)})),kills:0,bonus:0,stations:0,shield:0}
 depth=0;branch=0;room(0);if(run.story)reel(S.chapter,()=>toast(run.loc))
}
function safePoint(x,z,d=0){
 const free=(x,z)=>valid(x,z,.52)&&(!d||dist(pos(x,z),player.position)>=d&&foes.every(e=>Math.hypot(x-e.p.x,z-e.p.z)>2.14)&&things.every(e=>e.kind!=='case'||Math.hypot(x-e.p.x,z-e.p.z)>1.7))
 if(free(x,z))return pos(x,z)
 for(let i=0;i<150;i++){let a=rand(-10,10),b=rand(-8,8);if(free(a,b))return pos(a,b)}
 return pos(0,7)
}

function room(path){
 cleanup();state='field';route=path;if(depth==1)branch=path
 run.weak=(ch()[4]+depth+path)%3;run.res=(run.weak+1)%3
 run.loc=ch()[1]+' · '+ch()[5][depth==2?3:depth+path]
 const map=rehearsal?.showcase?.index===3?12:depth==2?[6,9,12,11,5,12][Math.min(5,S.chapter)]:1+((S.chapter*3+depth+path)%11)
 build(Math.min(S.chapter+1,6),map,(S.chapter+depth+path)%2);spawnParty(0,7.31)
 run.members.forEach((h,i)=>{h.cd=h.echo=0;h.queued=false;if(h.hp>0)h.hp=Math.min(h.hp,maxHP(i))})
 wave=0;shield=0;startWave();placeCache();toast(run.loc+'\n弱 '+crew[run.weak].el+'　·　抗 '+crew[run.res].el)
}
function waveMax(){return rehearsal?1:2+Number(depth==2||depth==1&&(route==1||S.chapter>2))}
function startWave(){
 wave++;let boss=depth==2&&wave==waveMax()
 let cnt=boss?1+(S.chapter>=2?2:0):3+Math.min(2,Math.floor(S.chapter/2))+Number(route==1)
 for(let i=0;i<cnt;i++){
  let kind=boss&&i==0?3:(i==0&&wave>1||route==1&&i==1)?2:i%2
  let root=drone(kind,[0xb84f37,0x46999a,0xba8c40,0xf4d3a0][kind])
  if(kind==3)bossDecor(root,Math.min(S.chapter,5))
  root.position.copy(safePoint((i-(cnt-1)/2)*3,-4+rand(-2,2),4.8))
  let hp=Math.floor([106,87,237,1050][kind]*(1+run.d*.36+.113*Math.min(6,S.chapter)))
  foes.push({kind,root,p:root.position,hp,max:hp,wait:.45+i*.32,wind:0,stun:0,parries:0,flash:0,phase:0})
 }
 if(wave>1)toast(boss?'首领现身 · '+['守票鸮','温室长','逆时钟','沉默法官','鸣笛者','长夜日轮'][Math.min(S.chapter,5)]:'新的回声正在聚集')
 dirty=true
}
function drop(e){
 run.kills++;run.cash+=7+run.d*3;run.members[hero].en=Math.min(100,run.members[hero].en+7)
 if(e.kind==3)run.seal=true
 if(Math.random()<.27||e.kind>=2)add('loot',e.p.x,e.p.z,'拾取遗物',e.kind)
 burst(e.p,colors[run.weak],1.8);clearGroup(e.root)
}
function complete(){
 passed=true;if(rehearsal){toast(rehearsal.atlas?'本层已安全 · R 查看路线':'演练完成 · 前往出口');dirty=true;return}run.stations++;S.stats[5]++;zones=[]
 for(let kit of S.kit)for(let o of kit)if(o)o.life=Math.max(0,o.life-7-run.d)
 if(depth<2)beacons()
 else gates()
 toast('站台安全　·　搜集物资后选择出口');dirty=true
}
function gates(){
 if(depth==0){add('gate',-4.9,-9.2,'补给线 · 恢复',0);add('gate',4.9,-9.2,'险路 · 双倍宝箱',1)}
 if(depth==1)add('gate',0,-9.25,'前往末站',0)
 add('escape',0,depth==2?-9.2:8.04,depth==2?'完成返航':'提前撤离')
}
function loot(o){
 if(o.kind=='case'){S.stats[1]++;Coach.event('mail')}
 let n=o.kind=='case'&&route?2:1
 let list=[]
 for(let j=0;j<n;j++){
  let gear=makeGear(Math.floor(rand(0,8)),Math.min(3,1+Number(Math.random()<.18+.19*run.d+.1*route)+Number(o.id==3)))
  Soundstage.fx('loot');run.stash.push(gear);list.push(label(gear));run.ore+=o.kind=='case'?2:1
 }
 toast('暂存 · '+list.join(' / '));burst(o.p,'#ffcc74',1.2);remove(o)
}

function use(){
 if(afterUse())return
 if(!near||panel)return
 if(opening){opening=null;Coach.event('interrupt');return}
 let o=near
 if(Coach.use(o))return
 if(rehearsal?.atlas&&atlasUse(o))return
 if(rehearsal&&o.kind==='escape')return endTest()
 if(rehearsal&&o.kind==="npc")return talk(5,"阿隼：从入口到这儿的路已经记录。再绕到另一侧看看，别漏了出口。",closeUI)
 if(o.kind=='work')shop()
 else if(o.kind=='news')mail()
 else if(o.kind=='signal')signal(o)
 else if(o.kind=='npc'){
  if(!run)citizen(o.id)
  else sceneDialogue(o.id,ch()[8],()=>{remove(o);gates();toast('线路已解锁')})
 }else if(o.kind=='train')prep()
 else if(o.kind=='case')openCache(o)
 else if(o.kind=='loot')loot(o)
 else{
  let left=things.filter(v=>['loot','case'].includes(v.kind)).length
  modal('confirm',o.title,'<p>'+(left?'本站仍有 '+left+' 份物资未收取。':'物资已收齐。')+(o.kind=='gate'?(o.id?' 险路守卫更多，但宝箱开出两件装备。':' 全体存活队员恢复 25% 生命。'):depth==2?' 成功返航将结算本次出勤。':' 提前撤离保留物资，主线仍需重新完成三站。')+'</p><hr>'+btn('再看看','closeUI()')+' '+btn('确认','interact()','btn'))
  interact=()=>{if(o.kind=='gate'){if(!o.id)heal(.25);depth++;room(o.id)}else finish(true)}
 }
}
function need(i){return 90+S.level[i]*20}
function finish(win){
 if(rehearsal)return endTest()
 let final=win&&depth==2&&run.story
 const {exp,gain,losses,next}=Rules.settleCargo(S,run,win)
 Object.assign(S,next);if(win&&run.seal)S.stats[0]++
 S.level.forEach((l,i)=>{S.xp[i]+=exp;while(S.xp[i]>=need(i)){S.xp[i]-=need(i);S.level[i]++}})
 const report='<div class="item">清理 '+run.stations+' 站　击退 '+run.kills+'　全队各 +'+exp+' 经验</div><p>'+(win?'带回 '+gain+' 券 · '+run.ore+' 铜晶 · '+run.stash.length+' 件装备<br>'+run.stash.map(label).join('　'):'遗失 '+losses+' 件穿戴装备，放弃暂存物资。仓库和等级保留。')+'</p>'
 function settle(j){
  if(final){if(run.encounter)(S.trips??={})[S.chapter]=run.encounter;S.choices.push(j);S.history.push(ch()[10][j]);S.step=0;S.chapter++;S.stats[4]=S.chapter}
  persist();town()
  const summary=()=>modal('settle',win?'返航成功':'救援抵达',report+(final?'<div class="item">'+(S.chapter==6?endings[j]:'已记录：'+S.history.at(-1))+'</div>':'')+'<hr>'+btn('回到浮灯港','closeUI()','btn')+' '+btn('整备战利品','shop()'),'',final&&S.chapter==6?'第一章完　/　'+S.history.at(-1):'SUNRAIL　 /　 结算')
  if(final&&S.chapter===6)reel(6+j,summary);else summary()
 }
 if(final)talk(-1,ch()[9],settle,true,ch()[10]);else settle()
}
function target(){
 if(Coach.active())return Coach.goal()||(!foes[0]?.root.visible?null:focusEnemy())
 if(rehearsal?.atlas)return atlasGuide()
 if(afterActive())return afterTarget()
 if(!run&&S.parcel!=null)return things.find(o=>o.kind==='npc'&&o.id===parcels[S.parcel][0])
 if(!run)return S.step<2&&S.chapter<6?things.find(o=>o.kind=='npc'&&o.id==ch()[2+S.step]):things.find(o=>o.kind=='train')
 if(rehearsal)return focusEnemy()||things.find(o=>o.kind==="escape")
 if(!passed)return focusEnemy()
 return ['signal','npc','case','gate','escape'].map(k=>things.find(o=>o.kind==k)).find(Boolean)
}
function journal(){
 if(rehearsal?.atlas)return atlasMap()
 if(afterActive())return afterglow()
 let a=target(),goal=run?run.loc:ch()[0]
 let map=tiles.map((row,i)=>row.split('').map((q,j)=>{let x=(j-5)*unit,z=(i-4)*unit,at=p=>Math.abs(p.x-x)<=unit/2&&Math.abs(p.z-z)<=unit/2
 return '<i style="display:inline-grid;place-items:center;width:23px;height:20px;background:'+(q=='#'?'#40616a':'#0e2631')+';margin:1px;color:'+(a&&at(a.p)?'#ffb73c':'white')+'">'+(at(player.position)?'▲':a&&at(a.p)?'◆':foes.some(e=>at(e.p))?'●':things.some(e=>at(e.p))?'◇':'&nbsp;')+'</i>'}).join('')).join('<br>')
 modal('map','线路手册','<div class="row"><div style="line-height:21px;white-space:nowrap">'+map+'</div><div><h3>'+goal+'</h3><p>▲ 自己　◆ 目标　◇ 交互点　● 敌人</p><b>'+taskText()+'</b><p>'+(run?'第一站 → 岔线 → 末站<br>暂存 '+run.stash.length+' 件 · '+run.ore+' 铜晶':'已结案 '+S.chapter+' / 6　·　'+money())+'</p></div></div><hr>'+btn('第二章 · 余晖邮局','afterglow()','btn',!!run)+' '+btn('投递进度','itinerary()','btn')+' '+btn('放映室','reels()','btn',!!run)+' '+btn('沿线手记','archiveTrips()','btn')+' '+S.history.map((s,i)=>btn(num(i+1)+' '+s,'replay('+i+')')).join(' ')+(run?'<p>'+run.stash.map(label).join('　')+'</p>':'<p>'+inquiries.map((o,i)=>o[0]+' · '+['未接取','进行中','已完成'][S.jobs[i]||0]).join('　')+'</p>'))
}
function replay(i){talk(-1,chapters[i][9]+(i==5?'|'+endings[S.choices[i]]:''),journal,true)}

// Residents are dynamic contacts, never a wall in the navigation grid.
// Resolving after each short step also keeps the F interaction ray clear.
function move(p,v,d,r=.32){
 const n=Math.ceil(Math.abs(d)/.14)||1,body=p===player?.position
 for(let i=0;i<n;i++){
  const ox=p.x,oz=p.z
  let x=ox+v.x*d/n,z=oz+v.z*d/n
  if(!valid(x,oz,r))x=ox
  if(!valid(x,z,r))z=oz
  if(body){
   for(let pass=0;pass<3;pass++){
    let hit=false
    for(const o of things){
     if(o.kind!=='npc')continue
     const radius=r+(o.bot?.37:.415),dx=x-o.p.x,dz=z-o.p.z,sq=dx*dx+dz*dz
     if(sq>=radius*radius)continue
     const len=Math.sqrt(sq)
     if(len<1e-7){x=ox;z=oz;continue}
     const fix=(radius+.00001)/len
     x=o.p.x+dx*fix;z=o.p.z+dz*fix;hit=true
    }
    if(!hit)break
   }
   if(!valid(x,z,r)||things.some(o=>o.kind==='npc'&&(x-o.p.x)**2+(z-o.p.z)**2<(r+(o.bot?.37:.415))**2))continue
  }
  p.x=x;p.z=z
 }
}
const dir=(a,b)=>b.clone().sub(a).setY(0).normalize()
function nearest(){let n,d=Infinity;for(let e of foes){let l=dist(e.p,player.position);if(e.hp>0&&l<d){d=l;n=e}}return n}
function float(p,str,col='#fff7ce'){
 const same=fx.find(f=>f.str&&f.ttl>.4&&dist(f.p,p)<.32&&/^↑?\d+$/.test(f.str)&&/^↑?\d+$/.test(str))
 if(same){same.str=String(parseInt(same.str.replace('↑',''))+parseInt(str.replace('↑','')));same.ttl=same.life;return}
 fx.push({p:p.clone(),str,col,ttl:.63,life:.63})
}
function swap(i,forced=false){
 const previous=hero,threat=run&&!forced&&run.members[hero].hp>0?danger(true):null
 if(i==hero||run&&((swCD>0&&!threat)||run.members[i].hp<=0))return
 resetPointer()
 if(run)run.members[hero].queued=false
 if(assist){assist.actor.root.visible=false;assist=null}
 party[hero].shot9=null
 let p=player.position.clone();player.visible=false;hero=i;player=party[i].root;player.position.copy(p);player.rotation.y=Math.atan2(face.x,face.z);player.visible=true;Bearing.swap()
 cueList=[];party[hero].advance=null;swCD=.39;comboCD=anim=guard=stun=0;inv=Math.max(inv,.22);if(!threat){burst(p,colors[i],1.8);Soundstage.fx('switch')}if(run)S.stats[3]++;dirty=true
 if(threat)coverStrike(threat,previous)
 if(!forced)Coach.event('swap')
}
function heal(f){if(run)run.members.forEach((m,i)=>{if(m.hp>0)m.hp=Math.min(maxHP(i),m.hp+Math.round(maxHP(i)*f))})}
function hurt(e,n,i=hero){
 if(e.hp<=0)return
 e.alert=true
 const mult=Rules.advantage(i,run.weak,run.res)
 streakLife=2.3;streak++
 if(run.members[i].echo>0)n*=1.16
 let d=Math.round(n*mult*(e.stun>0?1.35:1));e.hp-=d;e.flash=.105
 if(e.kind==3&&!e.enraged&&e.hp<=e.max*.52){
  e.enraged=true;e.hp=Math.max(e.hp,Math.ceil(e.max*.45));e.special=.05;e.stun=0;e.wait=.45;e.wind=0;e.parries=0
  burst(e.p,gold,5);toast(bossNames[Math.min(S.chapter,5)]+' · 第二阶段\n连续场地技，注意移动')
 }
 float(e.p,(mult>1?'↑':'')+d,colors[i]);run.members[i].en=clamp(run.members[i].en+5+value(i,2)+(i===1?2*talent(1,1):0),0,100)
 if(Coach.active()&&anim>0&&[2,7,8,17,18].includes(party[i]?.specialty))Coach.event('combo',chain)
 if(e.training||e.drill)e.hp=Math.max(e.hp,e.max*.15)
 if(e.hp<=0)drop(e)
 dirty=true
}
function look(v){Bearing.look(v)}
function aoe(r,pow,all=false){
 for(let e of foes)if(e.hp>0&&dist(player.position,e.p)<r&&(all||dir(player.position,e.p).dot(face)>-.21))hurt(e,power(hero)*pow)
}

function strike(){
 if(!run||panel||charge||opening||anim>.055||guard>0||stun>0||dash>0)return
 let e=counter>0&&replyTo?.hp>0?replyTo:focusEnemy(),p=player.position;if(e)Bearing.focus(e)
 const ct=counter>0;counter=0
 const a=party[hero]
 if(a.specialty===17&&anim>0)return
 chain=ct?0:comboCD>0?(chain+1)%5:0
 a.specialty=ct?9:[2,7,8,17,18][chain]
 anim=a.duration=a.actions[a.specialty].getClip().duration
 comboCD=anim+.34;cueList=[]
 const q=[1.23,1.36,1.92,1.8,2.35][chain]
 if(!ct&&ambush(e)){
  dashTo(e);hurt(e,e.max*2);hitstop=.115;inv=.5;chain=2;arc(p,2.4,colors[hero]);float(p,'静默拆解');return
 }
 if(ct){
  Response11.counterStrike(e,a,counterPower)
 }else{
  const k=hero,j=chain,reaches=[.35,.36,.32,.34,.18],split=j===2||j===3
  Soundstage.fx('swing'+(j%3+1))
  const connect=(second=false)=>{
   const tracked=a.bearing?.target,e=tracked?.hp>0&&foes.includes(tracked)?tracked:focusEnemy()
   if(e)Bearing.focus(e)
   if(second)Soundstage.fx('swing2',.74)
   if(k===1){
    let root=ball(scene,colors[1],p.x,1,p.z,.15,.15,.15,false)
    pulses.push({root,i:k,vel:face.clone(),ttl:.78,n:q*power(k)*(split?.55:1),e})
   }else{
    let r=(k===2?3.44:2.98)+(j>=2?.66:0)
    const was=streak
    aoe(r,q*(split?.55:1),j>=2)
    arc(p,r-.29,colors[k],j>=2?1.62:1.17,j===3?.88:j===4?-.31:0,!!(j%2)!==second)
    if(!k&&j===4)tongues(p,2.96)
    if(streak!==was){Soundstage.fx('hit'+(j%3+1));shake=j===4?.083:.034;hitstop=j===4?.064:.032;scatter(e?.p||p,colors[k],10)}
   }
  }
  if(e&&dist(p,e.p)>(e.training?2.37:1.43))a.advance={amount:Math.min(j===3?1.13:.62,dist(p,e.p)-(e.training?2.34:1.31)),done:0,dir:face.clone()}
  else a.advance=null
  if(j===3)inv=Math.max(inv,.54)
  cueAt(anim*reaches[j],connect)
  if(split)cueAt(anim*.63,()=>connect(true))
 }
}
function cast(ult){
 if(!run||panel||stun>0||dash>0||opening||finisher)return
 const m=run.members[hero]
 if(ult){if(m.en>=100){resetPointer();cueList=[];party[hero].advance=null;beginFinale()}return}
 if(m.echo>0){resetPointer();guard=0;reprise(m);return}
 if(m.cd>0)return
 cueList=[];party[hero].advance=null;resetPointer();m.cd=[5-.5*talent(0,1),10,8][hero]
 resolveCast(false);m.echo=3;Coach.event('skill')
}
function resolveCast(ult){
 let p=player.position,e=focusEnemy();if(e)Bearing.focus(e)
 Soundstage.fx(ult?'slam':['fire','water','stone'][hero]);inv=ult?.819:.31;party[hero].specialty=ult?6:5;party[hero].duration=ult?(hero<2?(.58/.211):1.28):.78;anim=ult?(hero<2?.58:.319):.78;chain=2;guard=0
 if(hero==0&&!ult){
  Blocking9.start(party[hero],false,e)
  inv=.46;Spell6.play(0,0,p,face)
  cueAt(.205,()=>{aoe(5.87,2.7);scatter(p,0xffc68a,10)})
  cueAt(.545,()=>{aoe(4.96,.98,true);scatter(p,0xff9359,13)})
  float(p,crew[hero].skill,colors[hero]);dirty=true;return
 }
 if(hero===1&&!ult)Blocking9.start(party[hero],false,e)
 if(hero==1){heal((ult?.41:.2)*(1+.15*talent(1,0)));if(!ult)for(let e of foes)move(e.p,dir(e.p,p),Math.min(2,dist(e.p,p)*.46))}
 if(hero==2){shield=(ult?70:40)+12*talent(2,0);if(ult)for(let e of foes){e.stun=3;e.wind=0}}
 let r=ult?16:4.96;aoe(r,ult?[6.5,4.8,5.2][hero]:[.98,1.84,2.66][hero],true)
 if(hero<2)Spell6.play(hero,ult?2:0,p,face)
 else{burst(p,colors[hero],ult?8:4.7);arc(p,ult?6:4,colors[hero],2)}
 if(ult){
  Coach.event('ult')
  if(hero===2)arc(p,5.45,colors[hero],1.68,.27,true)
  hitstop=.05
  motionPose(party[hero],'Finale',hero<2?.789:.75,t);tickFX(.055)
 }
 shake=ult?.102:.09;float(p,crew[hero][ult?'ult':'skill'],colors[hero]);dirty=true
}
function defend(roll){
 if(!run||stun>0||dash>0||roll&&party[hero].recovery>0||!roll&&parCD>0)return
 resetPointer()
 if(roll){
  dash=.435;inv=Rules.defenseWindow(run.d).evade;guard=0;party[hero].recovery=.735;aim.copy(input());if(!aim.lengthSq())aim.copy(face)
  let threat=danger();if(threat&&threat.wind<=Rules.defenseWindow(run.d).perfect)parry(threat,true);else Soundstage.fx('dodge')
 }else if(parCD<=0){guard=Rules.defenseWindow(run.d).guard;parCD=.64;Impact11.play('ready',player.position,danger(true)?.p,hero);Soundstage.fx('block')}
 party[hero].specialty=0;party[hero].advance=null;cueList=[];anim=0;dirty=true
}
let counterPower=3.6
function parry(e,dodge,dual=false){
 const reward=Rules.reactionReward(dodge?'dodge':dual?'assist':'guard')
 const reaction=Rules.respond(e.kind,e.parries,(hero===2?2:1)*reward.stacks,dodge)
 counterPower=reward.counterScale;replyTo=e
 Coach.event(dodge?'dodge':dual?'assist':'guard')
 const m=run.members[hero];m.en=Math.min(100,m.en+reward.energy)
 if(!dodge)e.wind=0
 counter=reaction.counter;inv=dodge&&run.d<2?Math.max(inv,reaction.immunity):reaction.immunity;Response11.contact(e,dodge,dual)
 if(!dodge){
  S.stats[2]+=reward.stacks;e.parries=reaction.count
  if(reaction.stun)e.stun=reaction.stun
  parCD=.17;guard=0;hurt(e,9)
 }
 float(player.position,dodge?'精准闪避':e.stun?'完美格挡 · 晕眩':'完美格挡','#ffed95');dirty=true
}
function inZone(e){return dist(player.position,e.center)<e.radius+.18}

function take(e){
 if(!inZone(e)||inv>0)return
 if(guard>0&&!e.red) {parry(e,false);return true}
 Coach.event('miss');Bearing.hit(e)
 let m=run.members[hero],d=Math.round([13,11,20,26][e.kind]*(1+.37*run.d+.043*S.chapter)),absorb=Math.min(d,shield)
 Soundstage.fx('hurt');shield-=absorb;d-=absorb;m.hp=Math.max(0,m.hp-d);inv=.55;stun=.24;shake=.158;anim=0;party[hero].specialty=0;party[hero].advance=null;cueList=[];resetPointer();streak=0;guard=0
 float(player.position,d?'-'+d:'吸收','#ff7958');burst(player.position,0xff5639,1.22);dirty=true
 if(!m.hp){let i=run.members.findIndex(a=>a.hp>0);if(i==-1){finish(false);return}
 swCD=0;swap(i,true);toast(crew[i].name+' 接替战斗')}
}
function navigate(e,dt){
 let a=e.p,b=player.position,n=dir(a,b),v=dist(a,b)
 if(v<(e.kind==1?5.8:e.kind==3?2.61:1.74))return
 let pace=dt*[2.24,1.63,1.94,2.46][e.kind]*(1+run.d*.11)
 if(!line(a,b)){
  if(!e.next||e.repath<t||dist(a,e.next)<.39){e.repath=t+.39;e.next=way(a,b)}
  if(e.next)n=dir(a,e.next)
 }
 move(a,n,pace)
 for(let other of foes)if(other!==e&&dist(a,other.p)<1.16)move(a,dir(other.p,a),dt*1.23)
}
function line(a,b){let d=dist(a,b);for(let i=.31;i<d;i+=.28){let q=a.clone().lerp(b,i/d);if(!valid(q.x,q.z,.34))return false}return true}
function way(a,b){
 if(levelMetrics)return atlasWay(a,b)
 let k=p=>Math.round(p.x)+(Math.round(p.z)+15)*40+15,start=k(a),queue=[start],visited=new Map([[start,null]]),best=start,m=99
 for(let z=0;z<queue.length;z++){
  let i=queue[z],x=i%40-15,y=Math.floor(i/40)-15,d=Math.hypot(x-b.x,y-b.z)
  if(d<m){best=i;m=d;if(d<.9)break}
  for(let u of [1,-1,40,-40]){let j=i+u;if(!visited.has(j)&&valid(j%40-15,Math.floor(j/40)-15,.38)){visited.set(j,i);queue.push(j)}}
 }
 while(visited.get(best)!=start&&visited.get(best)!=null)best=visited.get(best)
 return pos(best%40-15,Math.floor(best/40)-15)
}
function tickEnemy(e,dt){
 if(e.hp<=0)return
 if(e.drill){
  if(e.flash<-.6)e.hp=e.max
  for(let i=0;i<run.members.length;i++)run.members[i].hp=maxHP(i)
 }
 if(e.training){e.flash-=dt;e.stun-=dt;e.root.children[0].position.y=.1+.085*sin(t*2.4);e.root.children[0].rotation.z=e.flash>0?.23:.04*sin(t*3);if(e.flash<-.85)e.hp=e.max;return}
 if(watchEcho(e,dt))return
 if(e.kind==3)bossPattern(e,dt)
 let m=e.root.children[0],a=e.p,b=player.position
 e.wait-=dt;e.stun-=dt;e.flash-=dt;m.position.y=.144+.123*sin(t*3+a.x)
 m.rotation.z=e.stun>0?.33*sin(t*14):e.flash>0?.24:0;m.rotation.x=e.wind>0?-.37*e.wind/e.time:0
 const age=t-e.recoil11
 if(age>=0&&age<.24){const w=(1-age/.24)**2;m.rotation.x=-.34*w;m.rotation.z+=.22*w*cos(age*27)}
 if(e.stun>0)return
 if(e.wind>0){
  e.wind-=dt
  if(e.wind<=0){const blocked=take(e);if(!run)return;if(!blocked)burst(e.center,e.red?0xff5640:gold,e.radius);e.wait=e.enraged?.65:[1.21,1.54,1.31,.96][e.kind];if(!blocked)m.rotation.x=.25}else Response11.warning(e)
 }else{
  e.root.rotation.y=Math.atan2(b.x-a.x,b.z-a.z)
  if(dist(a,b)<[2.23,6.8,2.42,3.4][e.kind]&&e.wait<=0){
   e.red=e.kind==1||e.kind>=2&&e.phase++%2==1
   e.instant=e.kind===0||e.kind>=2&&!e.red
   e.cued11=false;e.time=e.wind=(e.instant?.55:[.78,.91,.88,.76][e.kind]+(e.red?.19:0))-run.d*.055
   e.center=e.red?b.clone():a.clone().lerp(b,.4);e.radius=e.red?(e.kind==3?3.02:1.79):e.kind==3?3.57:2.04
  }else navigate(e,dt)
 }
}

const input=()=>travelInput(pos(+!!(key.KeyD||key.ArrowRight)-!!(key.KeyA||key.ArrowLeft),+!!(key.KeyS||key.ArrowDown)-!!(key.KeyW||key.ArrowUp)).normalize())
function tick(dt){
 t+=dt;tickFX(dt);particleTick(dt);Spell6.tick(dt);echoTick(dt);flourishTick(dt)
 dash-=dt;guard-=dt;counter-=dt;stun-=dt;parCD-=dt;swCD-=dt;inv-=dt;anim-=dt;comboCD-=dt;shake=Math.max(0,shake-dt)
 let a=party[hero],p=player.position,v=input(),speed=Bearing.speed(crew[hero].speed+value(hero,3))
 const beforeX=p.x,beforeZ=p.z
 // Brake before reversing. Keep the input heading alive while the feet change support.
 if(v.lengthSq()&&!(run&&controls.manual)&&dash<=0&&stun<=0&&anim<=0&&!charge){
  const arc=a.bearing?.arc,alignment=v.dot(face)
  if(alignment<-.00001)speed=0
  else if(arc&&Math.abs(arc.delta)>2.30){
   const f=clamp((arc.age/arc.length-.5)/.46,0,1)
   speed*=f*f*(3-2*f)
  }
 }
 for(let o of party)o.recovery=Math.max(0,(o.recovery||0)-dt)
 if(dash>0){move(p,aim,dt*(5+9*sin(PI*dash/.435)));if((a.ghostAt||0)<t){a.ghostAt=t+.087;slideGhost(a)}}
 else if(stun<=0)move(p,v,dt*speed*(charge?.26:anim>0?.52:1))
 if(!run){p.z=clamp(p.z,-6.45,8.95);p.x=clamp(p.x,-11.37,11.37);Bearing.turn(dt,v,p.x-beforeX,p.z-beforeZ)}
 if(run){
  for(let m of run.members)m.cd=Math.max(0,m.cd-dt)
  if(a.advance&&a.advance.dir&&anim>0&&a.specialty!==18){
   const r=a.advance,u=clamp((1-anim/a.duration)/(r.peak||.48),0,1),x=u*u*(3-2*u)
   move(p,r.dir,r.amount*(x-r.done));r.done=x;if(u===1)a.advance=null
  }
  Blocking9.advance(a,p)
  Bearing.turn(dt,v,p.x-beforeX,p.z-beforeZ)
  tickCues(dt)
  if(a.specialty===17&&anim<=0&&stun<=0&&dash<=0&&guard<=0){if(pointerOrders[0]===0)pointerOrders.shift();a.specialty=0;chain=3;comboCD=.12;counter=0;strike()}
  else tickPointer(dt)
  for(let f of pulses){
   if(f.e&&f.e.hp>0)f.vel=dir(f.root.position,f.e.p)
   f.root.position.addScaledVector(f.vel,dt*17);f.ttl-=dt
   let e=foes.find(e=>e.hp>0&&Math.hypot(e.p.x-f.root.position.x,e.p.z-f.root.position.z)<.91)
   if(e){hurt(e,f.n,f.i);Soundstage.fx('hit2');f.ttl=0}
   if(f.ttl<=0)f.root.removeFromParent()
  }
  pulses=pulses.filter(f=>f.ttl>0)
  if([3,4].includes(rehearsal?.showcase?.index)){
   for(const m of run.members){m.en=100;if(!m.echo&&anim<=0)m.cd=0}
  }else weather(dt);if(!run)return
  for(let e of foes){tickEnemy(e,dt);if(!run)return}
  foes=foes.filter(e=>e.hp>0);searchTick(dt)
  if(!foes.length&&!passed){
   if(wave>=waveMax())complete()
   else if(!spawning)spawning=1.32
   else if((spawning-=dt)<=0){spawning=0;startWave()}
  }
 }
 a=party[hero];p=player.position
 const dx=p.x-beforeX,dz=p.z-beforeZ,walk=Math.hypot(dx,dz)
 viewRig.travel=walk>.0001&&!(viewRig.third&&(key.KeyS||key.ArrowDown))&&v.lengthSq()&&stun<=0&&dash<=0&&anim<=0&&!charge?{x:dx,z:dz}:null
 if(Coach.active())Coach.walked(walk,v)
 Response11.foot(walk)
 if(!Response11.poseHeld(a))Bearing.pose(a,t,dx,dz)
 player.visible=true
 let obj=null,d=2.32
 for(let o of things){
  if(o.figure){
   o.root.visible=true
   o.figure.rotation.y= (o.p.x>0?-.64:.64)+.08*sin(t+o.id);o.figure.scale.y=o.figure.scale.x*(1+.004*sin(t*2+o.id))}
  if(o.bot)o.bot.position.y=.2*sin(t*2)
  let r=dist(o.p,p);if(r<d&&(!levelMetrics||line(o.p,p))){d=r;obj=o}
 }
 if(near!=obj){near=obj;dirty=true}
 traceLight(a,dt)
 cam.lerp(p.clone().add(pos(0,run?-1:-1.66)),1-Math.exp(-dt*8))
 cameraRig()
 for(const o of things)if(o.figure&&!o.bot){
  const v=o.p.clone().sub(p),w=camera.position.clone().sub(p).setY(0),r=w.length()
  w.normalize();v.y=0;const d=v.dot(w)
  const fade=viewRig.third&&d>.24&&d<r&&v.addScaledVector(w,-d).length()<.63
  if(fade&&!o.fadeMaterials){
   o.fadeMaterials=[]
   o.figure.traverse(m=>{
    if(!m.isMesh)return
    m.material=m.material.clone();m.userData.owned=true
    m.material.alphaHash=true;o.fadeMaterials.push(m.material)
   })
  }
  if(o.fadeMaterials)for(const m of o.fadeMaterials)m.opacity=fade?.2:1
 }
 let pts=petals.geometry.attributes.position
 for(let i=0;i<pts.count;i++){pts.setX(i,pts.getX(i)>19?-19:pts.getX(i)+dt*(.42+.29*sin(i+t)));pts.setY(i,pts.getY(i)<0?9:pts.getY(i)-dt*(.44+.14*cos(i)))}pts.needsUpdate=true
}
function taskText(){
 if(Coach.active())return '乘务学校 · X 重练当前步骤，N 跳过，F1 教学目录'
 if(rehearsal?.atlas)return atlasTask()
 if(afterActive())return afterTask()
 if(rehearsal?.showcase?.index===3)return "自由排演　·　连点四次自动落地，长按重击"
 if(rehearsal?.showcase?.index===4)return '黄光按空格，成功后点左键　/　黄光按 Tab 协防'
 if(rehearsal?.showcase)return passed?"前往出口按 F 返回标题":"实战试演 · 击退 "+foes.length+" 个回声"
 if(rehearsal)return "试跑 · 剩余 "+foes.length+" 个回声，出口可随时返回"
 if(!run&&S.parcel!=null)return '送信给 '+residents[parcels[S.parcel][0]]+' · '+parcels[S.parcel][1]
 if(!run)return S.chapter==6?'首章完结 · 按 R 进入余晖邮局':S.step==2?'在红色电车前按 F 出勤':'与 '+residents[ch()[2+S.step]]+' 交谈'
 return !passed?'清除回声　'+wave+' / '+waveMax()+'　·　剩余 '+foes.length:things.some(o=>o.kind=='signal')?(depth?'调查岔路遗物':orders[Math.min(5,S.chapter)]+' · 剩 '+things.filter(o=>o.kind=='signal').length):things.some(o=>o.kind=='npc')?'找到野外证人':depth==2?'搜集物资，前往返航点':'选择出口或提前撤离'
}
function project(p,y=0){return viewProject(p,y)}
function tag(p,h,s,cls='label',css=''){
 let [x,y]=project(p,h);if(x< -120||x>innerWidth+120||y< -100||y>innerHeight+100)return '';return '<div class="'+cls+'" style="left:'+x.toFixed(1)+'px;top:'+y.toFixed(1)+'px;'+css+'">'+s+'</div>'
}
function meter(p,c){return '<div class="meter"><i style="width:'+clamp(p*100,0,100)+'%;--accent:'+c+'"></i></div>'}

function labels(){
 let a=target(),s=zoneUI()+encounterUI()+rhythmUI()+Response11.prompt(),placed=[]
 const [px,py]=project(player.position,1.85)
 if(a?.root&&typeof a.kind==="string"&&(!levelMetrics||dist(a.p,player.position)<18))s+=tag(a.p,.05,'','goalpulse')
 for(let o of things){
  let hot=o===a||near==o
  if(levelMetrics&&!hot&&dist(o.p,player.position)>10)continue
  if(levelMetrics&&dist(o.p,player.position)>18)continue
  if(run&&!levelMetrics&&!passed&&!hot&&o.kind!=="npc")continue
  if(!hot&&!run&&dist(o.p,player.position)>6.1)continue
  if(!run&&(near===o||!o.root.visible))continue
  let text=(hot?'<em>◆</em>':'')+o.title
  let above=o.kind=='npc'?(o.id===7?1.65:2.12):o.kind=='loot'?.98:o.kind==='train'?2.86:1.96
  const [x,y]=project(o.p,above)
  if(viewRig.third&&Math.abs(x-px)<96&&Math.abs(y-py)<112){
   if(!hot)continue
   above+=.88
  }
  if(levelMetrics){
   const [lx,ly]=project(o.p,above),margin=clamp(o.title.length*8+25,62,180)
   if(lx<margin||lx>innerWidth-margin||ly<55||ly>innerHeight-64)continue
   if(!hot&&placed.some(([x,y])=>Math.abs(x-lx)<margin+68&&Math.abs(y-ly)<36))continue
   placed.push([lx,ly])
  }
  s+=tag(o.p,above,text,hot?'label hot':'label')
 }
 if(a){
  let [x,y]=project(a.p,1.44)
  if(x<42||x>innerWidth-42||y<43||y>innerHeight-42){
   let r=Math.atan2(y-innerHeight/2,x-innerWidth/2),d=Math.min((innerWidth/2-56)/Math.abs(cos(r)),(innerHeight/2-57)/Math.abs(sin(r)))
   s+='<div class="pointer" style="left:'+(innerWidth/2+d*cos(r))+'px;top:'+(innerHeight/2+d*sin(r))+'px;transform:translate(-50%,-50%) rotate('+r+'rad)">➤</div>'
  }
 }
 for(let e of foes){
  if(e.hp<=0||!e.root.visible)continue
  let h=e.training?1.53:e.kind==3?3.66:e.kind==2?2.54:e.kind===1?1.77:1.82,w=e.wind>0&&(!e.instant||e.wind<=Rules.cueWindow(true,run.d)&&inZone(e)),col=e.red?'#ff3b28':'#ffdc43'
  if(w){
   if(e.instant!==true)s+=viewRing(e.center,e.radius,col,1-e.wind/e.time)
  }
  if(levelMetrics&&!w&&dist(e.p,player.position)>13)continue
  let [ex,ey]=project(e.p,h),off=0
  while(placed.some(([px,py])=>Math.abs(px-ex)<(levelMetrics?158:92)&&Math.abs(py-ey+off)<35))off+=37
  placed.push([ex,ey-off])
  s+=tag(e.p,h,(w?'<strong style="color:'+col+';font-size:'+(e.wind<.3?21:15)+'px">'+(e.red?'✦ 闪避':'✦ 格挡')+'</strong>':!e.alert&&wave===1&&e.kind<3?'巡游':e.stun>0?'✧ 眩晕':e.kind>1?(e.kind==3?(e.enraged?'狂热':'首领'):'精英')+' '+e.parries+'/'+(e.kind==3?3:2):'')+meter(e.hp/e.max,e.flash>0?'white':'#fa5c48'),'hp','margin-top:-'+off+'px')
 }
 if((guard>0||shield>0)&&!assist&&counter<=0)s+=tag(player.position,2.72,guard>0?'◈ 格挡':counter>0?'左键　反击！':'护盾 '+shield,'label hot')
 let callout=''
 for(let f of fx)if(f.str){
  if(!/[0-9]/.test(f.str)||/协防|护盾|盐花|时间/.test(f.str)){callout=f.str;continue}
  const age=1-f.ttl/f.life
  s+=tag(f.p,1.36+age*1.25,f.str,'damage','color:'+f.col+';opacity:'+Math.min(1,f.ttl*4)+';margin-left:'+(29+age*32)+'px;font-size:17px')
 }
 if(callout)s+='<div class="actname">'+callout+'</div>'
 overlay.innerHTML=s
}
function hud(){
 let h=crew[hero],m=run?.members[hero],tip=run?run.loc:afterActive()?afterLocation():'浮灯港 · 中央站'
 let p=crew.map((a,i)=>{
  let hp=run?run.members[i].hp:maxHP(i),en=run?run.members[i].en:0
  return btn(pic(i)+'<label><div class="split"><strong>'+(i+1)+' '+a.name+'</strong><small>'+(run?hp+'/'+maxHP(i):'Lv.'+S.level[i]+' '+a.el)+'</small></div>'+meter(hp/maxHP(i),'#79e3c0')+(run?meter(en/100,a.color):'')+'</label>','swap('+i+')','member '+(hero==i?'active':''),hp<=0).replace('class="member','style="--accent:'+a.color+'" class="member')
 }).join('')
 let keybtn=(k,n,fn,cd=0,ready=false)=>btn('<i>'+(cd>0?cd.toFixed(1):k)+'</i>'+n,fn,'key '+(cd>0?'cool':ready?'ready':''))
 ui.innerHTML='<div class="party">'+p+'</div>'+(Coach.active()?Coach.card():'<div class="quest"><small>'+(rehearsal?.atlas?'分层试跑　/　'+rehearsal.atlas.plan.floors.length+' 层　　暂存 '+run.stash.length+' 件':run?names[run.d]+'　'+(depth+1)+' / 3　　暂存 '+run.stash.length+' 件':afterActive()?'CH. 02　/　余晖邮局':'CH. 01　 /　 '+num(Math.min(6,S.chapter+1))+'　'+ch()[0])+'</small><h3>'+tip+'</h3><p>◆　'+taskText()+(target()?'　'+Math.ceil(dist(player.position,target().p))+' m':'')+'</p>'+(run?'<p>弱 '+attr(run.weak)+'　抗 '+attr(run.res)+'　·　'+run.kills+' 击退</p><p>'+(controls.manual?'中键换目标':'Z 自动索敌')+'　/　'+(controls.smart?'智能防御':'右键闪避')+'</p>':'')+Coach.hint()+'</div>')+

 '<div class="utility">'+btn(viewRig.third?'G 切至 2D':'G 切至 3D','toggleView()','')+(viewRig.third?'<span class="tag">按住 Alt　鼠标</span>':'')+btn('Esc 暂停','pause()','')+btn(levelMetrics?'R 地图':'R 手册','journal()','')+btn('C 队伍','squad(hero)','')+(!run?btn('B 工坊','shop()','')+btn('来信亭','mail()',''):'')+'</div><div class="tools">'+(run?keybtn('Tab','切换','swapNext()',swCD)+keybtn('空格','格挡','defend(false)',parCD)+keybtn('右','闪避','defend(true)',party[hero].recovery)+keybtn('左',counter>0?'反击':'连击 / 重击','if(event.detail===0)queueTap()',0,counter>0).replace('<button ','<button data-primary-action ')+keybtn('E',m.echo>0?reprises[hero]:h.skill,'cast(false)',m.echo>0?0:m.cd,m.echo>0)+keybtn('Q',h.ult+' '+m.en+'%','cast(true)',0,m.en>=100):'<span class="tag">WASD　移动　 /　 F　交互</span>')+'</div>'+(near?btn('F　'+(near.kind=='npc'?'交谈 · ':'')+near.title,'use()','hint'):'')
 dirty=false
}
function pause(){if(Coach.active())return modal('pause','练习暂停','<p>当前步骤会保留。练习不消耗主线物资。</p><hr><div class="row">'+btn('继续练习','closeUI()','btn')+btn('教学目录','help()')+btn('重练当前步骤','Coach.restart()')+btn('跳过这一步','Coach.skip()')+btn('声音设置','Soundstage.menu()')+btn('退出教学','Coach.leave()')+'</div>');modal('pause','旅程暂停','<p>'+taskText()+'</p><hr><div class="row">'+btn('继续','closeUI()','btn')+btn('操作指南','help()')+btn('全屏','full()')+btn('画面设置','graphicsMenu()')+btn('粒子预览','particleMenu()')+btn(viewRig.follow?'移动跟镜':'自由镜头','followSwitch()')+btn('声音设置','Soundstage.menu()')+btn(controls.smart?'智能防御':'右键闪避',"tune('smart')")+btn(controls.manual?'Z 手动锁定':'Z 自动索敌',"tune('manual')")+(rehearsal?btn(rehearsal.showcase?'结束试演':'结束试跑','endTest()'):run?btn('放弃出勤','abandon()'):btn('关卡试跑','testRoomMenu()')+btn('返回标题','title()'))+'</div>')}
function abandon(){modal('abandon','放弃本次出勤','<p>按阵亡结算，将丢失穿戴装备及暂存物资。</p><hr>'+btn('继续出勤','closeUI()')+' '+btn('确认放弃','finish(false)','primary'))}
function swapNext(){for(let j=1;j<3;j++){let i=(hero+j)%3;if(!run||run.members[i].hp>0){swap(i);return}}}
window.addEventListener('keydown',e=>{
 if(document.getElementById('journey-account')?.open||!assets.sui||document.getElementById('loading'))return;let k=e.code;if(['Space','Enter','ArrowDown','ArrowUp'].includes(k))e.preventDefault()
 if(k==='AltLeft'||k==='AltRight')return
 if(k==='F1')e.preventDefault()
 if(e.repeat)return
 if(Coach.keys(k)){e.preventDefault();return}
 if(k==="F2"&&!panel&&!!player){e.preventDefault();document.body.classList.toggle("clean-view");return}
 if(k==="F3"){e.preventDefault();toggleStats();return}
 if(panel){
  if(panel==='mix'){if(k==='Escape')Soundstage.back();return}
  if(panel==='squad'&&k==='Escape'&&closeGearBag())return
  if(panel==='five'){
   if(k==='Escape')FiveView.close()
   if(e.target?.tagName!=='SELECT'&&e.target?.tagName!=='INPUT'){
    if(k==='Space')FiveView.pause()
    if(k==='ArrowLeft'||k==='ArrowRight')FiveView.step(k==='ArrowLeft'?-1:1)
   }
   return
  }
  if(panel==="ultimate"){if(["Enter","Escape","Space"].includes(k))endFinale();return}
  if(panel==="film"){if(k==="Escape")nextShot(true);else if(["Space","Enter","KeyF"].includes(k))nextShot();return}
  if(panel==="after"&&k==='KeyR'){closeUI();return}
  if(panel=='settle'&&k=='Escape'){closeUI();return}
  if((panel==='training'||panel==='squad')&&k==='KeyC'){closeUI();return}
  if(panel=='talk'){if(['Enter','KeyF','Space'].includes(k))talkNext?.();if(k=='Digit1'||k=='Digit2')talkNext?.(+k.at(-1)-1)}
  else if(panel=='title'){if(k=='Enter')start()}
  else if(k=='Escape'||(panel=='map'&&k=='KeyR')||(panel=='shop'&&k=='KeyB')||(panel=='squad'&&k=='KeyC'))closeUI()
  else if(k=='Enter'&&panel=='confirm')interact()
  return
 }
 key[k]=true
 if(e.shiftKey&&/^(Key[WASD]|Arrow)/.test(k))key.shiftMove=true
 if(k.startsWith('Digit')&&[1,2,3].includes(+k.at(-1)))swap(+k.at(-1)-1)
 if(k=='KeyG')toggleView()
 if(k==='KeyZ')tune('manual')
 if(k==='Tab'){e.preventDefault();swapNext()}
 if(k==='Space')defend(false)
 if(k=='KeyF'||k=='Enter')use()
 if(k==='KeyE'||k==='KeyQ')cast(k==='KeyQ')
 if(k=='KeyB'&&!run)shop()
 if(k=='KeyC')squad(hero)
 if(k=='KeyR')journal()
 if(k=='Escape')pause()
})
window.addEventListener('keyup',e=>{
 delete key[e.code]
 if(!e.shiftKey||e.code.startsWith('Shift')||!(key.KeyW||key.KeyA||key.KeyS||key.KeyD||key.ArrowUp||key.ArrowLeft||key.ArrowDown||key.ArrowRight))delete key.shiftMove
})
$('#world').oncontextmenu=e=>e.preventDefault()
attachPointer()
window.onblur=()=>{stopKeys();if(!panel&&run)pause()}
function stopKeys(){resetPointer();key={}}
function resize(){
 let a=innerWidth/innerHeight,h=Math.min(37/a,clamp(22.5/a,13.4,20))
 camera.left=-a*h/2;camera.right=a*h/2;camera.top=h/2;camera.bottom=-h/2;camera.updateProjectionMatrix();if(player)cameraRig()
 renderer.setPixelRatio(qualityStats().dpr);renderer.setSize(innerWidth,innerHeight);dirty=true
}
window.onresize=resize
let last=0,hudAt=0
function frame(ms){
 requestAnimationFrame(frame);qualityFrame(ms);let elapsed=(ms-last)/1000,dt=Math.min(.05,elapsed);last=ms;travelTime(ms,elapsed)
 Response11.restore();Soundstage.poll();statsTick(ms)
 if(panel==='five'){FiveView.draw(ms);return}
 if(panel==='ultimate'){finaleFrame(dt);return}
 if(panel==='film'){playShot(dt,ms);return}
 if(panel==='squad'||panel==='training'){rosterTick(ms);return}
 if(state=='title')return
 if(panel==='particles'){particleTick(dt);renderer.render(scene,camera);return}
 if(!panel){
  if(hitstop>0)hitstop-=dt
  else tick(Coach.adjust(dt))
  if(Coach.active()&&!panel)Coach.update()
  if(!panel){Response11.update(dt);labels();if(dirty||ms>hudAt){hud();hudAt=ms+116}}
  renderer.render(scene,camera)
 }else if(dirty){renderer.render(scene,camera);dirty=false}
}
const relics=[
 ['半截蜡笔','蜡笔盒里塞着一张罚单。有人在车厢墙上画了四十七个小人。处罚一栏写着：「下次记得带蓝色，海不能总是灰的。」|穗：爸的字。最后那个勾，总像一只想要飞出去的鸟。','空白验票簿','第七页有一层很薄的蜡。你用袖子擦了擦，一张半透明的地图从夹层里滑出来。|小日：乘客没有被遗失。他们只是暂时没有地址。'],
 ['不会发芽的麦粒','一只旧信封上画着两行刻度。上面一行记录温度，下面一行记录每个清晨还能想起来的名字。|汐岚：从第十九天起，温度没有再降下去。名字却越来越少。','蓝色玻璃瓶','瓶里装着一个女人的笑声。她说，锅里留了半碗粥，凉了就拿小火再热一下。|穗：她不记得自己是谁，还记得有人会饿。'],
 ['十三只螺母','每一只螺母都被磨成不同的花瓣形状，按大小排好，刚好围成一朵向日葵。|砾：老头子跟我说，他每救活一台机器，就做一朵花。这一朵，他一直没找着合适的花瓶。','折角维修单','维修单上只有一处折痕。展开时，有人用力划掉「人为故障」，改成了「为人故障」。|砾：这字得给他看看。这么多年，他总觉得是自己一个人闯的祸。'],
 ['未寄出的申请','纸上整整齐齐签着二十四个名字。最底下那行是一串歪斜的圆圈，一直画到了信封上。|汐岚：医院里不能握笔的人，请护士牵着手画圈。她们一直在等收件回执。','一小片镜子','一枚银色的扣子被钉在镜框后面。正面照出一个披着雨衣的女孩，正踩着积水去学校。|穗：那条街早就沉了。鹭每天站在堤坝上，原来真的看得见她。'],
 ['哑掉的铃','砾把铃里的盐垢抠干净。铃声钻进水里，又从另一侧的窗户钻了回来。|弦音：谢谢。现在我要宣布，今天的晚点到此结束。','第三十七号座位','椅背后有一本袖珍词典，所有名词都被蓝笔圈过，只剩动词完好如初。|穗：吃饭、跑步、拥抱、回家。我好像知道他们是靠什么坚持到今天的了。'],
 ['驾驶室便条','明天早班，记得带伞。给小穗买蜡笔，不要买黄的，黄色她已经有三支了。|穗：我后来买了整盒。只有黄色一直舍不得用。','末站票夹','里面是四十七张已经打好孔的票。最后一张的目的地被擦掉过很多次，最终填上了「随便哪里」。|余舟：只要是明天，去哪里都行。']
]
const orders=['校准两座信标','封存两份声纹','重启两处阀门','点亮两座灯塔','接通两支话筒','校准两只时钟']
function beacons(){
 let set=depth==0?[-1,1]:[branch?1:-1]
 for(let side of set){
  let pts=[]
  for(let z=-2;z<=1;z++)for(let x=2;x<=4;x++)if(valid(x*unit*side,z*unit,.62))pts.push(pos(x*unit*side,z*unit))
  let v=pts[Math.floor(rnd()*pts.length)]||safePoint(side*4,0)
  let o=add('signal',v.x,v.z,depth?'调查 · '+relics[Math.min(S.chapter,5)][2*branch]:orders[Math.min(5,S.chapter)].slice(0,2)+' · '+(side>0?'东':'西'),side)
  let q=grp(o.root)
  cyl(q,metal,0,.34,0,.44,.68,8,.75);cyl(q,brass,0,.73,0,.36,.16,8)
  ring(q,gold,0,1.31,0,.48,.064,true);ball(q,0xffdf78,0,1.3,0,.146,.274,.15,false);batch(q)
 }
}
function signal(o){
 let i=Math.min(5,S.chapter)
 function resolve(){
  burst(o.p,gold,2.74);remove(o);run.cash+=28;run.ore++;heal(.08)
  if(!things.some(o=>o.kind=='signal')){
   if(depth==0){gates();toast('线路切换完成 · 已恢复生命')}
   else if(run.story){let v=safePoint(0,-8.87),n=[7,6,8,9,11,10][i];add('npc',v.x,v.z,residents[n],n);toast('证人抵达 · '+residents[n])}
   else gates()
  }
 }
 if(depth==1)talk(-1,relics[i][branch*2+1],()=>run.story?dispatchEventStory(i,resolve):resolve());else resolve()
}

const phenomena=['轨道风','盐花泉','蒸汽口','倒走的钟','水下回声','双日凌空']
let zones=[],zDelay=4
function weather(dt){
 if(rehearsal&&!rehearsal.showcase||!run||passed){zones=[];return}
 if(wave===1&&!foes.some(e=>e.alert))return
 let c=Math.min(S.chapter,5),p=player.position
 zDelay-=dt
 if(zDelay<0){
  zDelay=depth==2?4.25:6
  let points=[p.clone()]
  if(c==0||c==4)for(let s of [-1,1])points.push(p.clone().add(pos(c?0:s*3,c?s*3:0)))
  if(c==1)points=[safePoint(p.x+2,p.z)]
  if(c==5||depth==2)for(let i=0;i<4;i++){let v=pos(cos(t+i*PI/2)*3,sin(t+i*PI/2)*3).add(p);if(cell(v.x,v.z))points.push(v)}
  zones=zones.concat(points.map((q,j)=>({p:q,ttl:1.62+j*.092,r:c==2?2.57:1.68,good:c==1})))
 }
 for(let z of zones){
  z.ttl-=dt
  if(z.ttl<=0){
   burst(z.p,z.good?0x76ffe2:0xe99055,z.r)
   if(dist(z.p,p)<z.r){
    if(z.good){heal(.13);float(p,'盐花 +13%','#94ffd9')}
    else if(dash>0||inv>0)continue
    else if(c==3&&!z.boss) {for(let m of run.members)m.cd+=2;float(p,'时间倒流 +2s')}
    else take({red:true,center:z.p,radius:z.r,kind:0})
   }
   if(!run)return
  }
 }
 zones=zones.filter(z=>z.ttl>0)
}
function zoneUI(){
 return zones.map(z=>{
 let c=z.good?'#47ffe2':'#ff8245'
 return viewRing(z.p,z.r,c,clamp(1-z.ttl/1.7,0,1))+tag(z.p,.13,z.boss?bossNames[Math.min(5,S.chapter)]:phenomena[Math.min(5,S.chapter)],'label')
 }).join('')
}
function showcase(i=tab,act=0){openRoster(i,3,act)}
const bossNames=['守票鸮','温室长','逆时钟','沉默法官','鸣笛者','长夜日轮']
function bossDecor(root,i){
 let q=grp(root),c=[0xfedf83,0xc1ee71,0xf39850,0xa7e8ff,0x6adfe1,0xff6b4c][i]
 for(let s of [-1,1]){
  if(i==0||i==4)for(let j=0;j<4;j++){
   let f=grp(q,s*(.81+j*.247),1.14+j*.117,-.17)
   f.rotation.z=-s*(.67+j*.214);cyl(f,j%2?brass:c,0,.11,0,.19,1.13,5,.01)
  }
  if(i==3){bar(q,brass,[0,1.68,0],[s*1.28,1.72,0],.045);bar(q,brass,[s*1.28,1.72,0],[s*1.28,.8,0],.021);cyl(q,c,s*1.28,.8,0,.15,.27,8,2.03)}
 }
 let count=[8,12,16,6,10,22][i]
 for(let j=0;j<count;j++){
  let a=j/count*TAU,f=grp(q,sin(a)*1.13,1.21+cos(a)*1.13,-.35);f.rotation.z=-a
  if(i==1)ball(f,c,0,0,0,.21,.55,.128)
  else box(f,j%2?brass:c,0,0,0,.09,j%2?.16:.39,.101,false)
 }
 ring(q,c,0,1.21,-.36,1.13,.027,true);if(i==2)clockwork(q,0,1.03,.587,.33)
 if(i==5){ring(q,c,0,1.21,-.369,1.42,.024,true);ring(q,gold,0,1.21,-.375,1.54,.013,true)}
 batch(q)
}
function bossPattern(e,dt){
 let i=Math.min(5,S.chapter)
 e.special=(e.special??1.86)-dt
 if(e.special>0||e.stun>0)return
 e.special=e.hp<e.max*.48?3.41:5.21
 let n=[3,6,5,4,4,8][i],p=player.position
 float(e.p,['验票穿行','花房复苏','时差连锁','终审','回声列车','落日潮汐'][i])
 if(i==1)e.hp=Math.min(e.max,e.hp+Math.round(e.max*.035))
 for(let j=0;j<n;j++){
  let a=j/n*TAU+t,u=i==0?pos((j-1)*2.5,0):i==2?pos((j-2)*1.52,(j-2)*.86):i==4?pos(0,(j-1.5)*2):pos(Math.sin(a)*(i==5?3.14:2.07),Math.cos(a)*(i==5?3.14:2.07))
  let v=p.clone().add(u)
  if(cell(v.x,v.z))zones.push({p:v,ttl:1.23+(i==2||i==4?j*.23:0),r:i==5?1.59:1.34,good:false,boss:true})
 }
}

const letters=[
 ['写给今天才入职的邮递员','浮灯港邮务局','收件人不在家时，请把信带回来。不要塞在门缝里。潮一涨，门缝便成了河道。|也不要轻易在信上盖「查无此人」。城里的路会改名，桥会挪动，人的名字还可能比路先消失。|局里有位老邮递员坚持把每封退信都送三遍。第一遍按门牌找，第二遍问街坊，第三遍去车站坐一整个早晨。|有人问他，第三遍是在等什么。他说，有些人要搭很久的车，才赶得上自己的一生。|老邮递员已经很久没来上班。他的桌上还有一枚崭新的工号牌：零七。今天它是你的了。'],
 ['退件：妈妈买的红围巾','小满','我在仓库找到了你小时候寄给自己的包裹。外面写着「长到可以单独乘车的时候拆开」。|红围巾的边角已经褪了色。里面有一张纸，画了六种打法。最后一种画到一半就停了，大约是画画的人自己也没弄明白。|我问陶站长，该不该按规矩销毁超期包裹。他说，先等等，等她长大。|你明明已经能独自穿过芦海了。老头却执意说，长大这种事，得由收件人亲自决定。|下次到票务室来吧。我会把包裹放在最上面一层，你得自己踮脚拿。'],
 ['温室里来了只麻雀','苇医生','它从破窗飞进来，第一天啄走了三粒麦子。第二天站在我的枕边，学母亲的声音叫我起床。|我气坏了。那是我攒了一整个夏天的声音。我拿着扫帚满屋追它，撞碎了七个瓶子。|于是我听见七个不同年纪的母亲一起笑。最年轻的那个，笑起来竟有一点像我。|第三天我把窗推开，给麻雀放了一小盘麦粒。它没有再开口，只把一根枯枝叼进来，横放在窗沿上。|今天我发现，它在搭窝。原来记忆到了别的身体里，也会知道该怎么过冬。'],
 ['给修理铺学徒的一封信','铜叔','我年轻时学修钟，师傅让我先学等。把钟摆拨到左边，看它自己荡到右边。手别碰，嘴也别动。|我嫌慢，偷偷伸手推了一把。师傅罚我拆了整面墙的钟，再挨个装回去。|那天晚上我睡在铺子里，满屋钟表没有一只走得一样快。可奇怪得很，每隔一阵，它们就会同时响一下。|这件事我一直想讲给你听。父子两个也像这样。有时你走得太快，有时我停在原地。|哪天咱们碰巧走到了一块儿，就把铺子关上，去下一盘棋。棋盘我已经修好了。'],
 ['灯芯保管办法 · 私人附页','鹭','每周一，换东侧的灯。每周二，换西侧的灯。周三看看灯罩有没有裂缝，周四把鸟窝搬去背风面。|每周五，我允许自己想她一刻钟。|我记得她总把一只袜子翻过来穿，记得她怕长翅膀的虫子，也记得她把最喜欢的颜色叫作「汽水瓶的底」。|这些东西写进报告，审阅的人会问，有什么证据能证明那是她。|没有证据。我只能在每周五，把这些事重新写一遍。写到她自己回来，指出我到底记错了哪一件。'],
 ['浮灯港失物招领','弦音','一把没有钥匙孔的锁，一张从来没有打开过的地图，一双鞋码相同但都属于左脚的鞋。|以上物品，由最后一班列车的乘务员代为保管。请失主在下一次日出之前认领。|还有一段口哨。每天到茶水时间，它就会从第五排座位底下钻出来，吹一段只有四个音的小调。|昨天，隔壁车厢有人跟着吹了第五个音。今天又有人补上第六个。|如果你是这段口哨的主人，也请不要着急赶来。我们想先听听，明天会不会有人吹出第七个音。'],
 ['投递回执 · 明天','穗','早晨醒来的时候，房间里很暗。我以为自己迟到了，抓起制服就往外跑。|街上的人也都醒着。有人在生炉子，有人在争论星星究竟会不会掉下来。铜叔举着棋盘追了砾三条街。|我走到港口最远的地方，坐下来等。云层变薄，海面上先有了一小块红色，接着，那块红色笨拙地、一点一点地爬出了水面。|和我画的一样歪。|明天早上的我，如果又在天亮前醒来，记得带一张纸。我们还有很多东西可以画。']
]
function mail(){
 modal('mail','来信亭 · 港边邮袋','<p>每完成一段旅程，邮袋就会多出一封信。已抵达 '+(S.chapter+1)+' / 7</p>'+btn('港内投递　'+(S.delivered?.length||0)+' / 6','parcelBook()','btn')+letters.slice(0,S.chapter+1).map(([title,author],i)=>btn(num(i+1)+'　'+title+'　 /　'+author,'readMail('+i+')','option')).join(''))
}
function readMail(i){talk(-1,letters[i][2],mail)}

preload()
