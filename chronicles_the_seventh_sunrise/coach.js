'use strict'
// The postal school runs in a normal rehearsal. Only verified outcomes earn a stamp.
const Coach=(()=>{
 const sections=[
  ['走上站台','移动、2D / 3D 切换、环视、轻步和换人',[
   ['move','迈出第一步','W A S D','按住任意方向，走出两米。方向键也可以。','移动 2 米'],
   ['overhead','切换到 2D 俯视','G','现在是 3D 跟随视角。按 G 切到 2D 俯视，从上方看站台布局。','已切换到 2D 俯视'],
   ['shoulder','回到 3D 第三人称','G','现在是 2D 俯视。再按一次 G，回到角色身后的 3D 视角。','已回到 3D 第三人称'],
   ['look','转动 3D 镜头','左右移鼠','直接向左或向右移鼠，无需按键。按住 Alt 释放指针，松开继续环视。滚轮调远近。','转动镜头'],
   ['sneak','放轻脚步','Shift + W','按住 Shift 再移动一米。首波未被发现时，可轻步绕过巡逻。','轻步 1 米'],
   ['swap','轮换领队','Tab','换一位队员上场。也可用 1、2、3 指定另一位队员。','完成换人']
  ]],
  ['接续动作','连击、蓄力、二段与终技',[
   ['combo','连上第二段','左键 × 2','靠近机械鸮，快速点两下左键，让第二段命中。连点四次会自动接落地。','第二段命中'],
   ['heavy','蓄满再松开','长按左键','按住左键，看到「蓄势完成」后松开。轻点只会打出普通攻击。','满蓄力重击'],
   ['echo','接出二段特技','E → E','按 E 释放特技，在 3 秒内再按 E。动作还没结束时也可以预先输入。','二段特技'],
   ['ult','释放终技','Q','能量达到 100% 时按 Q。练习会自动补满能量，按回车可跳过演出。','完成终技']
  ]],
  ['看懂闪光','黄光反击、红光闪避、切人协防',[
   ['counter','挡住，再反击','空格 → 左键','等金色十字亮起，按一次空格。格挡成功后，立刻点左键反击。','反击命中'],
   ['dodge','避开红光','右键','红光不能格挡。等红色交叉闪光亮起，按右键精准闪避。可同时按方向键。','精准闪避'],
   ['assist','让队友接应','Tab','这次不要按空格。等黄光亮起，按 Tab 切人，让两名队员一起反击。','双人协防']
  ]],
  ['带回邮袋','寻找邮箱、站定启封与撤离',[
   ['mail','取出暂存物资','靠近 → F','走到金色标记旁，按一次 F 后站定 2.4 秒。移动、受击或再按 F 都会中断。','启封成功'],
   ['exit','带着物资返航','靠近 → F','走到橙色光圈，按 F 撤离。正式出勤要成功返回，暂存物资才会入库。','模拟撤离']
  ]]
 ]
 const steps=sections.flatMap(([name,desc,rows],group)=>rows.map(([id,title,keys,tip,goal],ix)=>({id,title,keys,tip,goal,group,ix})))
 const idKey='sunrail.school.v1'
 let book={passed:[],hints:true},page=0,back='title'
 function restore(){book={passed:[],hints:true};try{const saved=JSON.parse(JourneyAccount.read(idKey));if(Array.isArray(saved?.passed))book={passed:steps.filter(x=>saved.passed.includes(x.id)).map(x=>x.id),hints:saved.hints!==false,fast:saved.fast===true}}catch{}
 }
 restore()
 function store(){try{JourneyAccount.write(idKey,JSON.stringify(book))}catch{}}
 function hints(){book.hints=!book.hints;store();dirty=true;if(panel==='guide')open(page)}
 const remaining=()=>steps.map((_,i)=>i).filter(i=>!stamp(steps[i]))
 const first=g=>steps.findIndex(s=>s.group===g)
 const active=()=>rehearsal?.lesson
 const stamp=s=>book.passed.includes(s.id)
 const progress=()=>steps.filter(stamp).length
 const label=()=>progress()===steps.length?'复习教学':progress()?'继续教学':'新手教学'
 const reference=[
  [['W A S D','移动。Shift 配合方向键轻步。按 G 在 2D 俯视与 3D 第三人称之间切换。'],['鼠标 / Alt','直接移鼠环视，滚轮缩放。按住 Alt 点界面，松开恢复环视。若窗口没有锁定指针，点击画面重试。'],['Tab / 1–3','轮换或指定领队。倒下的队员不能上场。'],['R / F','R 打开线路手册。靠近金色标记按 F 调查，回车或点击推进对白，选项用 1、2。']],
  [['左键','短点出招，连点接下一段。按住超过 0.26 秒进入蓄势，约 0.82 秒蓄满，松开释放。'],['E → E','特技后 3 秒内可追加二段。不同队员能追加伤害、治疗或护盾。'],['Q','满能量释放终技，回车跳过演出。实战中命中和成功防守能补充能量。'],['Z / 中键','Z 切换自动索敌与手动锁定。按鼠标中键锁定或轮换目标。']],
  [['黄光 · 空格','金色十字出现时按空格。成功后 1.46 秒内点左键反击。普通回声挡一次即可眩晕，精英两次，首领三次；砾一次计两层。'],['红光 · 右键','红色交叉闪光不能格挡。延时招式先显示范围，在即将命中时右键闪避；精准闪避也可反击。'],['黄光 · Tab','在黄光时切换到另一名存活队员可触发协防，自动接两次反击。'],['右键模式','默认始终闪避。暂停页可开启智能防御，黄光时优先格挡。所有难度保留闪光。']],
  [['F · 启封','首波可按 Shift 轻步。避开注视或清场后，靠近邮箱按 F 一次，站定至进度条结束。险路需 3.2 秒，可得双份装备。'],['◆ · 路线','在中央站先找陶站长，再找小满，最后去红电车。每次出勤有三站；清场后调查信标，按提示前往下一站。'],['橙色 · 撤离','提前撤离可保住物资，主线需完成末站。全队倒下将失去出勤穿戴和暂存物资。'],['C / B','C 打开队员档案，回城后点装备槽查看同位置物品、比较和替换。B 在城内打开工坊。']]
 ]
 function open(g){
  const l=active()
  if(panel!=='guide')back=state==='title'?'title':panel==='pause'?'pause':'play'
  page=g??(l?steps[l.n].group:state==='title'?steps.find(s=>!stamp(s))?.group??0:!run?0:passed?3:2)
  const [name,desc,rows]=sections[page],can=back==='title'||!!l
  const next=remaining()[0]
  const tabs=sections.map(([title,hint,set],i)=>'<button class="lesson-tab '+(page===i?'selected':'')+'" aria-pressed="'+(page===i)+'" onclick="Coach.open('+i+')"><small>'+num(i+1)+'</small><span>'+title+'</span><em>'+set.filter(([id])=>book.passed.includes(id)).length+' / '+set.length+'</em></button>').join('')
  const index=rows.map(([id,title,keys],i)=>'<button class="lesson-index '+(book.passed.includes(id)?'stamped':'')+'" '+(can?'onclick="Coach.start('+(first(page)+i)+',true,true)"':'disabled')+'><span>'+(book.passed.includes(id)?'✓':num(i+1))+'</span>'+title+'<b>'+keys+'</b></button>').join('')
  const flash=page===0?'<div class="view-tip"><b>2D 俯视</b><span>看路线</span><kbd>←　G　→</kbd><b>3D 第三人称</b><span>移鼠环视</span></div>':page===2?'<div class="lesson-signals"><span><i>✦</i> 黄光　格挡或协防</span><span><i>╳</i> 红光　闪避</span></div>':''
  const ref=reference[page].map(([keys,tip])=>'<div class="lesson-note"><b>'+keys+'</b><span>'+tip+'</span></div>').join('')
  const cta=can?btn('练习本课','Coach.start('+first(page)+',true)','ghost')+btn(progress()&&next!=null?'继续未完成的步骤':'从头练习','Coach.resume()','btn'):btn('返回游戏','closeUI()','btn')
  show('guide','<div class="veil"><div class="panel school"><div class="head"><div><small>浮灯港邮务局　 /　 乘务学校</small><h2>操作教学</h2></div>'+btn('×','Coach.close()','circle')+'</div><div class="lesson-grid"><aside>'+tabs+'<div class="lesson-count">已掌握 '+progress()+' / '+steps.length+meter(progress()/steps.length,'#f2c480')+'</div></aside><article><h3>'+name+'</h3><p>'+desc+(can?'　·　点选下方步骤可直接练习':'　·　回到标题可进入实操练习')+'</p><div class="lesson-list">'+index+'</div>'+flash+ref+'</article></div><div class="lesson-bar">'+btn(book.hints?'新手提示：开':'新手提示：关','Coach.hints()')+(page===2&&can?btn(book.fast?'防守：原速':'防守：慢练','Coach.tempo()'):'')+cta+'</div><p class="lesson-bottom">'+(can?'练习使用独立队伍，不消耗主线物资。':'本页暂停当前游戏。')+'　F1 查阅　·　Esc 返回　·　V 静音　·　F2 隐藏界面</p></div></div>')
 }
 function close(){if(back==='title')title();else if(back==='pause')pause();else closeUI()}
 function tempo(){book.fast=!book.fast;store();if(active())active().fast=book.fast;open(2)}
 function resume(){
  const pending=remaining()
  if(!pending.length)return start()
  start(pending[0],false,false,pending)
 }
 function start(n=0,groupOnly=false,solo=false,plan=null){
  if(active())leave()
  if(state!=='title'||rehearsal||!steps[n])return
  playDemo(4)
  const group=steps[n].group
  const l=rehearsal.lesson={n,plan,cursor:0,end:solo?n+1:groupOnly?first(group)+sections[group][2].length:steps.length,groupOnly,solo,from:n,partner:foes[0],ok:[],miss:[],fast:!!book.fast}
  run.loc='芦海 · 乘务学校'
  prepare(l)
 }
 function leave(){
  if(!active())return
  const e=active().partner
  if(!foes.includes(e))foes.push(e)
  endTest()
 }
 function prepare(l){
  if(panel)closeUI()
  const s=steps[l.n],e=l.partner
  Object.assign(l,{at:t,pass:0,msg:'',until:0,distance:0,amount:0,orbit:false,last:'',stage:0,tries:0,primed:false})
  for(const o of things.slice())remove(o)
  resetPointer();key={};cueList=[];Response11.clear();Spell6.clear()
  for(const f of fx)disposeFX(f)
  fx=[];for(const p of pulses)p.root.removeFromParent();pulses=[]
  if(assist)assist.actor.root.visible=false
  opening=assist=replyTo=lockOn=null
  anim=counter=guard=stun=hitstop=dash=parCD=swCD=comboCD=shake=streak=streakLife=0;inv=.35
  for(const [i,a] of party.entries()){
   a.advance=a.shot9=null;a.specialty=0;a.recovery=0;a.root.visible=i===hero
   Object.assign(run.members[i],{hp:maxHP(i),echo:0,cd:0,queued:false,en:100})
  }
  const cargo=s.group===3
  passed=cargo||s.group===0;foes=passed?[]:[e]
  if(e){
   e.root.visible=!cargo&&s.group!==0
   e.p.set(.22,0,2.43)
   Object.assign(e,{kind:s.id==='dodge'?1:0,wind:0,time:.55,wait:2.15,flash:0,hp:e.max,stun:0,alert:!cargo,training:s.group!==2,drill:true,cued11:false,red:false,parries:0})
  }
  if(cargo){
   e.p.set(0,0,-9);e.root.visible=false;e.alert=false
   const isExit=s.id==='exit'
   add(isExit?'escape':'case',isExit?1.46:1.12,isExit?.45:1.05,isExit?'模拟撤离':'练习邮箱')
  }
  const third=s.id!=='shoulder'
  const still=s.group===0&&s.ix>0&&l.n!==l.from&&dist(player.position,pos(0,4.2))<4
  if(viewRig.third!==third){l.setting=true;try{toggleView()}finally{l.setting=false}}
  if(!still){
   player.position.set(0,.02,4.2)
   Object.assign(viewRig,{yaw:cargo?-.13:s.group===2?.81:s.group===1?.56:0,pitch:.205,distance:5.06,lift:0,swing9:0,push9:0})
   cam.copy(player.position);Bearing.look(pos(0,-1));cameraRig()
  }
  l.yaw=viewRig.yaw;viewRig.lookUntil=t+1.8;near=null;clearTimeout(toastTime);$('#toast').className='';dirty=true
 }
 function mark(l,ok){
  if(l.pass)return
  const s=steps[l.n]
  if(ok){
   if(!stamp(s)){book.passed.push(s.id);store()}
   l.ok.push(s.id);Soundstage.fx('ready',.62)
  }else l.miss.push(s.id)
  l.pass=ok?1:-1;l.until=t+(ok?.92:.28);dirty=true
 }
 function notice(l,str,seconds=1.45){l.msg=str;l.until=t+seconds;dirty=true}
 function event(type,detail){
  const l=active()
  if(!l||l.pass)return
  const s=steps[l.n]
  if(type==='view'){
   if((s.id==='overhead'&&!detail)||(s.id==='shoulder'&&detail))mark(l,true)
   return
  }
  if(type==='mail'&&s.id==='mail'||type==='swap'&&s.id==='swap'||type==='ult'&&s.id==='ult'||type==='echo'&&s.id==='echo'||type==='assist'&&s.id==='assist'||type==='dodge'&&s.id==='dodge')return mark(l,true)
  if(s.id==='combo'&&type==='combo'){
   if(detail>0&&l.primed)mark(l,true)
   else if(detail===0){l.primed=true;dirty=true}
  }
  if(s.id==='heavy'&&type==='heavy'){
   if(detail>=1)mark(l,true)
   else notice(l,'松得早了。等蓄力条满，再松开左键。')
  }
  if(s.id==='counter'){
   if(type==='guard'){l.stage=1;l.msg='';dirty=true}
   if(type==='counter'&&l.stage===1)return mark(l,true)
  }
  if(s.group===2&&type==='miss'){
   l.tries++
   notice(l,s.id==='dodge'?'看到红色交叉闪光时按右键，不要按空格。':s.id==='assist'?'等黄光出现再换人。切早了只会普通换人。':parCD>0?'格挡早了，等黄色十字亮起再按。':'黄光亮起时按一次空格，再点左键。',1.24)
  }
  if(s.id==='assist'&&type==='guard')notice(l,'挡住了！这次换成黄光时按 Tab。')
  if(s.id==='counter'&&type==='assist')notice(l,'这是协防。下一次请按空格。')
  if(s.id==='echo'&&type==='skill'){l.primed=true;l.msg='';dirty=true}
  if(s.id==='mail'&&type==='interrupt')notice(l,'启封中断。再按一次 F，松开方向键站定。',2)
 }
 function done(l){
  const n=l.ok.length,miss=l.miss.slice(),from=l.from,single=l.groupOnly,solo=l.solo,again=l.plan?'Coach.start('+from+',false,false,['+l.plan.join(',')+'])':'Coach.start('+from+','+single+','+solo+')'
  leave()
  const target=miss.length?steps.findIndex(s=>s.id===miss[0]):steps.findIndex(s=>!stamp(s))
  const extra=miss.length?'本次跳过 '+miss.length+' 步：'+miss.map(id=>steps.find(s=>s.id===id).title).join('、')+'。':'所有选定步骤都已完成。'
  modal('graduate',miss.length?'本次练习结束':'练习完成','<div class="graduate"><strong>'+n+' <small>/ '+(n+miss.length)+' 步</small></strong><p>'+extra+'</p><p>累计掌握 '+progress()+' / '+steps.length+'。正式出勤按原速进行，练习物资不带回主线。</p></div><div class="row">'+(target>=0?btn(miss.length?'补练跳过的步骤':'继续练习',miss.length?'Coach.start('+target+',false,false,['+miss.map(id=>steps.findIndex(s=>s.id===id)).join(',')+'])':'Coach.resume()','btn'):'')+btn('再练一次',again)+btn('教学目录','Coach.open('+steps[from].group+')')+btn(S.seen?'继续旅程':'启程','start()','btn')+'</div>','title()','浮灯港邮务局　 /　 练习回执')
 }
 function use(o){
  const l=active()
  if(!l||o.kind!=='escape')return false
  if(steps[l.n].id==='exit')mark(l,true)
  return true
 }
 function adjust(dt){
  const l=active(),e=foes[0]
  if(!l||l.pass||l.fast||!e||steps[l.n].group!==2)return dt
  return e.wind>0&&e.wind<=Rules.cueWindow(e.instant,run?.d)&&inZone(e)?dt*.34:dt
 }
 function update(){
  const l=active()
  if(!l||panel)return
  const s=steps[l.n]
  if(l.pass&&t>=l.until){
   if(l.plan){if(++l.cursor>=l.plan.length)return done(l);l.n=l.plan[l.cursor]}
   else if(++l.n>=l.end)return done(l)
   prepare(l);return
  }
  if(l.pass)return
  if(l.msg&&t>l.until){l.msg='';dirty=true}
  if(s.id==='look'&&l.orbit){
   const angle=viewRig.yaw-l.yaw
   l.amount=Math.min(1,Math.abs(Math.atan2(sin(angle),cos(angle)))/.19)
   if(viewRig.third&&l.amount>=1)mark(l,true)
  }
  if(l.primed&&s.id==='echo'&&!run.members[hero].echo&&anim<=0){l.primed=false;notice(l,'二段时间已过。重新按 E 起手。')}
  if(l.primed&&s.id==='combo'&&comboCD<=0){l.primed=false;notice(l,'连段断了，试着更快地连点两下。')}
  if(s.id==='counter'&&l.stage&&counter<=0&&!(anim>0&&party[hero].specialty===9)){
   l.stage=0;notice(l,'上次已挡住。下一次看到反击提示就点左键。')
  }
  let status=context(l,s)
  if(l.last!==status){l.last=status;dirty=true}
 }
 function walked(amount,direction){
  const l=active()
  if(!l||l.pass||dash>0||anim>0||stun>0||!direction.lengthSq())return
  const id=steps[l.n].id
  if(id!=='move'&&!(id==='sneak'&&sneaking()))return
  l.distance+=amount;l.amount=Math.min(1,l.distance/(id==='move'?2:1))
  if(l.amount>=1)mark(l,true)
 }
 function context(l,s){
  if(l.pass)return l.pass>0?'✓　'+s.goal:'已跳过本步'
  const e=foes[0]
  if(s.id==='overhead'||s.id==='shoulder')return viewRig.third?'当前 3D · 按 G 切到 2D 俯视，从上方看站台和路线。':'当前 2D · 按 G 回到 3D 第三人称，鼠标会控制镜头。'
  if(s.id==='look'&&!viewRig.third)return '先按 G 切回第三人称，再左右移动鼠标。'
  if(s.id==='mail'&&l.msg&&!opening)return l.msg
  if(s.id==='mail'&&opening)return '正在启封，保持站立，不用继续按 F。'
  if(s.group===3&&near)return '现在按 F　·　'+near.title
  if(s.id==='counter'&&l.stage)return counter>0?'格挡成功！现在点左键反击。':'等待反击命中…'
  if(s.group===2&&e?.wind>0&&e.wind<=(e.red?Rules.defenseWindow(run.d).perfect:Rules.cueWindow(true,run.d))&&inZone(e))return s.id==='dodge'?'红光！现在按右键。':s.id==='assist'?'黄光！现在按 Tab。':'黄光！现在按空格。'
  if(l.msg)return l.msg
  if(s.id==='combo'&&l.primed)return '第一段已命中，继续点左键！'
  if(s.id==='heavy'&&charge)return charge.ready?'蓄势完成！松开左键。':'继续按住左键，等进度条满。'
  if(s.id==='echo'&&run.members[hero].echo>0)return '特技已释放，现在再按一次 E。'
  if(s.group===1&&e&&dist(e.p,player.position)>2.96)return '离陪练有些远，靠近它。按 X 可以重新站位。'
  return s.tip
 }
 function card(){
  const l=active(),s=steps[l.n],title=sections[s.group][0],tip=context(l,s)
  let amount=l.pass>0?1:l.amount
  if(!l.pass){
   if(l.primed||l.stage)amount=.5
   if(s.id==='heavy'&&charge)amount=clamp(charge.time/.82,0,1)
   if(s.id==='mail'&&opening)amount=opening.time/opening.total
  }
  const step=l.plan?l.cursor+1:l.n-l.from+1,count=l.plan?l.plan.length:l.end-l.from
  let keys=s.keys
  if(s.id==='counter'&&l.stage)keys='左键'
  const flash=!l.pass&&tip.includes('光！')
  return '<div class="coach '+(l.pass>0?'won':flash?s.id==='dodge'?'red':'gold':'')+'"><div class="coach-head"><span>'+title+(s.group===2?(l.fast?' · 原速':' · 慢练'):'')+'</span><b>'+num(step)+' / '+num(count)+'</b></div><div class="coach-title">'+s.title+'</div><kbd>'+keys+'</kbd><p>'+tip+'</p>'+meter(amount,l.pass>0?'#92edd0':'#f0c173')+'<div class="coach-keys">X 重练　 N 跳过　 F1 目录　 Esc 暂停</div></div>'
 }
 function hint(){
  if(!book.hints||rehearsal||S.chapter!==0||afterActive())return ''
  let msg=''
  if(!run)msg=near?'F 互动　·　回车或点击继续对白':S.step===2?'到红电车前按 F，选择「常规」。':'WASD 移动　·　G 切换 2D / 3D　·　R 找目标'
  else if(opening)msg='保持站定，启封后物资暂存。'
  else if(near?.kind==='case')msg=watched()?'先避开注视或清场，再启封邮箱。':'按一次 F 后站定，等进度条满。'
  else if(counter>0)msg='现在点左键，追击刚才的目标。'
  else if(passed)msg=things.some(o=>o.kind==='signal')?'靠近金色标记按 F，调查后解锁出口。':'橙色出口可保住物资，主线需完成第三站。'
  else if(run.members[hero].echo>0)msg='附着中，再按 E 接出二段。'
  else if(depth===0)msg='连点左键出招　·　黄光按空格，红光按右键'
  else if(depth===1)msg='黄光出现时按 Tab，队友会协防反击。'
  else msg='能量达到 100% 后，按 Q 释放终技。'
  return '<div class="coach-hint">'+msg+'<small>F1 操作教学　·　H 收起提示</small></div>'
 }
 function keys(k){
  if(k==='F1'){
   if(panel==='guide')close()
   else if(!panel||panel==='title'||panel==='pause')open()
   return true
  }
  if(panel==='guide'){
   if(k==='Escape')close()
   else if(k==='ArrowLeft'||k==='ArrowRight')open((page+(k==='ArrowLeft'?3:1))%4)
   else if(k==='Enter'&&(back==='title'||active()))start(first(page),true)
   return true
  }
  if(panel==='graduate'&&k==='Escape'){title();return true}
  const l=active()
  if(panel)return false
  if(l){
   if(k==='KeyX'){if(!l.pass)prepare(l);return true}
   if(k==='KeyN'){if(!l.pass)mark(l,false);return true}
  }else if(k==='KeyH'&&!rehearsal){
   hints();toast(book.hints?'新手提示已开启':'已收起新手提示　·　H 恢复，F1 查阅教学');return true
  }
  return false
 }
 function restart(){if(active()){const l=active();if(l.pass){if(l.pass>0)l.ok.pop();else l.miss.pop()}prepare(l)}}
 function skip(){if(active()){closeUI();if(!active().pass)mark(active(),false)}}
 function orbit(){const l=active();if(l&&steps[l.n].id==='look')l.orbit=true}
 function goal(){return active()&&steps[active().n].group===3?things[0]:null}
 return {restore,open,close,start,orbit,resume,restart,skip,active,leave,label,hints,tempo,card,hint,goal,event,walked,use,update,adjust,keys,progress,step:()=>active()?steps[active().n]?.id:null}
})()
