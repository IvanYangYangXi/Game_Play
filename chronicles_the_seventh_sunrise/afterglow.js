'use strict'
// 第二章 · 余晖邮局。实例使用城市移动、寻路标记、实机对话和 StoryKit，不进入战斗结算。
const After=(()=>{
 const files=[
  {
   title:'没有门的十七号',place:'浮灯港 · 旧邮政街',style:0,map:0,
   brief:'一封信回到柜台六次。每一次，退件理由都是「收件人尚未出生」。地址却写在七年前的地图上。',
   intro:'小满：你上次说信投不出去，就放回寄件人手里。喏，麻烦你把手伸出来。|穗：给我的？|小满：寄件人是浮灯港邮局。我们俩里头，只有你肯跑楼梯。|信封上写着「柳巷十七号，冬青收」。邮区栏盖着一枚没有针脚的圆戳。|汐岚：先查门牌。没有门的地方也能有人住。',
   evidence:[
    [1,'退件簿','小满：看这六张单子。名字全一样，笔迹却每年都粗一点。|穗：去年还把「青」字最后一横写到格子外头去了。|小满：是啊。一个没出生的人，字倒是长得挺快。','六次退件，六种年龄的字。'],
    [4,'柳巷合照','顾婆婆：十七号？那是一块空地。收容所的孩子们在那里排队等合影。|顾婆婆：记不清姓氏的，站在冬青树下面。照片洗出来，背后就写个「冬青」。|顾婆婆：抹掉名字容易，找人可得靠两只脚。','冬青是给一群孩子用的合称。'],
    [-1,'脱漆的门牌','你用指甲刮掉十七号牌上的青苔。背面有道窄槽，正好能塞进半张相纸。|砾：这不是门牌。往上一托……看，后头还有十六个卡口。|穗：是照相馆挂底片的架子。','十七是相纸在架上的次序。'],
    [-1,'树洞里的铅笔','树洞最深处有一支扁铅笔，笔杆上刻着十七个小短杠。|纸条说：「只要下一个来的人还有地方接着写，我们就没搬家。」','一支被十七双手削过的扁铅笔。']
   ],
   question:'信应该送给谁？',answers:['柳巷第十七户的屋主','合照里共用名字的孩子们','还没出生的第十七个孩子'],correct:1,
   hint:'把门牌翻过来。哪种地址需要一排相纸卡口？',
   reveal:'小满：里头是一张补登姓名的申请。十七个签名框，盖一遍章，就都能找回旧名字。|穗：下面还有一行。|小满：我认得。这是最后那个小孩写的。|「我已经叫冬青七年了。能不能先问我一声？」',
   choices:['逐人投递，等各自答复','在树下设一只共用信箱'],
   effects:['十七张回执各有折法。其中一张卷成纸管，说话时得凑到耳边。','第二天，信箱里多了一条规矩：谁也不许替别人开信。'],
   stamp:['纸管回执','冬青叶扣'],secret:'铅笔末端的齿印和小满的一模一样。她没说自己当年站在哪边。'
  },
  {
   title:'一盏灯，三种暗号',place:'芦海 · 雾渡口',style:1,map:1,
   brief:'没有船靠岸，雾笛却响了一夜。岸边的人把每一次长鸣都听作求救。',
   intro:'阿隼：我在渡口趴了一夜。每九分钟，雾里就有谁拿勺子敲一下锅。|砾：那是雾笛。你饿得连耳朵都长胃了。|阿隼：你听完再笑。最后那一下，是有人在等回答。|芦苇向两边伏倒，露出一截只能从岸上拨动的回信杆。',
   evidence:[
    [5,'巡线员的笔录','阿隼：头一声只够眨个眼。第二声拖得我能把手套摘下来。|穗：第三声呢？|阿隼：我咳了一下，没听清。','前两声：短，长。'],
    [7,'小日的录音','小日：前部损坏。仅保留尾音。|两声哨音先后响起，第一声在雾里绕了一大圈，第二声像水珠落进杯底。|小日：请勿将我的打嗝录入航海日志。','后两声：长，短。'],
    [-1,'渡口译码板','板上只剩三行：长长短，遇险；短短长，请求靠岸；短长短，请等我。|下方另刻着一行小字：「回信时，照原样敲。」','原样复诵，才算收到。'],
    [-1,'两张船票','两张儿童票背对背粘在一起，一面写「我先走」，另一面写「我不催你」。|汐岚：两张票只有一张打了孔。','留在岸上的票，没有打孔。']
   ],
   question:'按顺序复诵三声雾笛',mode:'morse',answers:['短鸣','长鸣'],code:[0,1,0],
   hint:'把阿隼的前两声与小日的后两声拼起来。两段中间共用一声。',
   reveal:'雾只掀开一角。系船桩上浮出一行铅笔字：「哥哥，我已经到了。你能不能再等我长大一点？」|阿隼：我妹妹离港那年才八岁。她怕别人一见面，就问她还记不记得我。|穗：你要回一句什么？|阿隼捏着回信杆，问你，能不能先替他做件不出声的事。',
   choices:['点一盏整夜不灭的灯','给候船椅加一条毛毯'],
   effects:['小灯在雾里亮着。谁都可以晚一点回去。','天快亮时，毛毯底下多了一双沾盐的小鞋。'],
   stamp:['雾灯玻璃','蓝格毯角'],secret:'你把那张没有打孔的票压在灯座下。第二天它被折成一条小船。'
  },
  {
   title:'会倒着长的花',place:'盐田 · 白玻璃温床',style:2,map:5,
   brief:'一条刚修好的巷子在凌晨消失。诊所门前，三盆盐花从果实退回了花苞。',
   intro:'苇医生：我验过土。昨晚没结冰，也没人来过。可今早，土里多了三张药方。|汐岚：这张写着我的名字。可我从没给一条街看过病。|砾：桥墩上也有一张。开的是三天卧床休息。|苇医生：别笑。先把温床的刻度排回去。盐花会告诉你，这条街为什么不肯醒。',
   evidence:[
    [6,'温床记录','苇医生：落到土上的第一样东西是灰，像烧掉了整整一本书。|汐岚：反着看，灰会重新长成字。','最先落下的是灰。'],
    [-1,'缺页的日历','一片软薄的铜叶夹在日历中。它下面压着厚厚一层灰，铜面上一点灰也没有。|穗：这片叶子比灰来得晚。','铜叶晚于灰。'],
    [-1,'玻璃下的脚印','脚印最深处埋着铜叶，鞋底花纹完整地印在上面。|砾：这只鞋踩下去时铜还热。叶子先到，人后到。','最后才有脚印。'],
    [-1,'倒写的处方','「不要在叫醒病人之前，先把她的梦拆掉。」落款是苇医生母亲的名字。|苇医生：她给我写的第一张处方，也是这个字。','没有病名的旧处方。']
   ],
   mode:'order',question:'倒放温床记录，从最后发生的事开始',answers:['灰烬','脚印','铜叶'],code:[1,2,0],
   hint:'从最后留下的脚印往回推。药方要求倒放。',
   reveal:'鞋印下的人一寸寸站起来。她摸着刚修好的墙，问工人：「巷子里的旧树呢？」|穗：是冬青。|汐岚：他们把树连根挖走，又给每家安上门牌。她找不到信箱了。|苇医生：这条街还没学会新的样子。你想让它先看见什么？',
   choices:['在新墙上描回老树的影子','留一块空地，等孩子们来种'],
   effects:['街口先出现一片影子。十几扇窗户循着它，一扇一扇亮起来。','房子没有立刻回来。第三天，空地上长出第一根带着门铃的幼枝。'],
   stamp:['墙灰拓印','铃芽种子'],secret:'处方的背面有一张小地图。每条巷子的尽头，都故意留了半寸空白。'
  },
  {
   title:'迟到四分钟的证人',place:'铜雨机库 · 夜班台',style:3,map:7,
   brief:'有人把十八点的交接簿提前签了。第一位到班的人，反倒成了唯一迟到的证人。',
   intro:'铜叔：要罚就罚我。表是我修的，时间是我教它走的。|砾：你一个月没上晚班了，怎么什么账都往自己头上记？|鹭：六点零四分，有人带走一箱旧姓名。值班表上，负责看管它的人六点就下班了。|穗：先别动那两只钟。它们走得不一样快。',
   evidence:[
    [2,'墙上的慢钟','铜叔：我拿整点的汽笛对过。墙钟永远慢四分钟，它走到六点，港里已经六点零四分了。','墙钟比港时慢四分钟。'],
    [9,'监察官的回执','鹭：我记的是港时。六点零四分，我看见那人推车出了门。|鹭：箱盖没锁，里面的纸一张都没飞出来。','离开时间：港时 18:04。'],
    [-1,'打卡机齿轮','机芯的铜轴穿过墙，直通那只慢钟。|砾：打卡机没有自己的表。墙上几点，它就印几点。','打卡机与墙钟同步。'],
    [-1,'双层箱底','夹层压着一件折得方方正正的雨衣。内侧绣着一句话：「替我值班的人，谢谢。」','一件比值班员小两号的雨衣。']
   ],
   mode:'clock',question:'把打卡机拨到证人离开的那一分钟',minute:0,
   hint:'港时 18:04，墙钟慢四分钟。打卡机读的是墙钟。',
   reveal:'你压下手柄。纸带印出十八点整。「交班」二字下面，还有一行细字：「代管权到期」。|鹭：那人没偷走箱子。他准时把它还了。|砾：还给谁了？|铜叔把雨帽压低，露出后面站着的十七个孩子。每个人怀里，抱着一张没填的表。',
   choices:['公布两只钟的误差，撤销处分','把交接簿交给当班人自己补写'],
   effects:['公告贴满三个站台。隔天，旧案复核的窗口排起长队。','夜班人写了半页，第一次用真名签了字。'],
   stamp:['校时票根','带油渍的签名'],secret:'原来雨衣是留给顶班的孩子的。铜叔在袖口加了一排可拆掉的针脚。'
  },
  {
   title:'消音室里的合唱',place:'沉城 · 录音回廊',style:4,map:9,
   brief:'同一场合唱录了三次。每一轨都少一个人，合起来却比名单多出一个声音。',
   intro:'弦音：本台临时插播一条寻人启事。丢失：一个休止符。拾到者请保持安静。|穗：你连寻人启事都要唱吗？|弦音：不唱，机器就替我接着唱。已经唱了两天了。|禾青：把三轨的空白找出来。有人一直想说话，偏偏被我们当成了杂音。',
   evidence:[
    [11,'高声部','弦音：我唱的第一拍，禾青唱的第二拍。第三拍我们谁也没张嘴。|穗：最后一拍呢？|弦音：最后那阵笑是我的，算我唱的吧。','甲轨空在第三拍。'],
    [3,'低声部','禾青：第一拍我在换气，第二拍轮到我唱，第三拍我把手按在弦上。第四拍拍得比谁都响。','乙轨第一、三拍无声。'],
    [-1,'伴奏唱片','唱针每走四格就会跳一次。第一格和最后一格有金色的磨痕，中间两格光洁如新。','伴奏第二、三拍无声。'],
    [-1,'录音间的门缝','门缝里夹着一根透明的鱼骨。碰它一下，远处就有人小声说：「再来一次，这回让我自己唱。」','一根会传声的鱼骨。']
   ],
   question:'三个声部同时停下，在哪一拍？',answers:['第一拍','第二拍','第三拍','第四拍'],correct:2,
   hint:'把三条记录的空白取交集。找的是共同沉默，不是最响的那一拍。',
   reveal:'第三拍到了。你把推子拉到底。|一个女孩的声音终于穿过静默：「我不叫冬青。我也不想改回原来的名字。」|弦音：那你想叫什么？|她说：「我想自己起一个。你们明天能不能再来问我？」|禾青：广播定在六点。要不要把她这句话播出去？',
   choices:['播出她同意公开的最后一句','留白一拍，明天当面再问'],
   effects:['早晨六点，整座港都听见了「明天再来」。有三个人赶在窗口开门前撤回了代签。','空白在收音机里停了一拍。街角几位老人第一次听见彼此的呼吸。'],
   stamp:['透明声纹','休止符'],secret:'鱼骨里的声音又多了一句：「别把我唱走音的那段剪掉。那是我。」'
  },
  {
   title:'写给从未寄出的人',place:'逆光线 · 零号邮槽',style:6,map:12,
   brief:'最后一个邮槽里，有一封来自明天的挂号信。信上的寄件人、收件人和投递员，都是你。',
   intro:'余舟：今天有个小姑娘来吃面，端着碗问，给自己写信算不算说谎。|穗：你怎么说？|余舟：我说，先吃，面坨了才叫骗人。|桌上留着一封挂号信。封口贴了六层邮票，每一层下面都是一张不同的脸。|穗：爸，我想请你陪我走到最后一站。|余舟：那你走慢点。我得记一记路。',
   evidence:[
    [10,'列车长的票夹','余舟：头回见那孩子，她把姓氏那栏涂成了一片海。|穗：你还让她上了车？|余舟：我只检查票，又不检查她想成为什么人。','票夹内页写着「姓名由本人填写」。'],
    [1,'小满的底稿','小满：我们都以为十七是最后一页。其实后头还有一张，拿来垫着写字的。|纸背是十七个名字叠起来的凹痕。最底下压着一行：「让她留着空白。」','最后一页没有签字。'],
    [-1,'明天的挂号信','「穗，我想好名字了。可是写在这里，你就会比我更早知道。请你把这封信投给明天的我。」|你把信纸举向天空。没有第二行，也没有藏在夹层里的答案。','她约好明天亲自告诉你。'],
    [-1,'第十八个卡口','邮槽下面多出一个新卡口。里面放着一张你出车时的照片，背面空着。|砾：站过去点。|咔嚓一声，照片里添了两个人。汐岚举着一碗面，砾的眼睛闭着。','一张终于把投递员也照进去的合影。']
   ],
   question:'三件证物放在一起，哪一项仍然缺失？',answers:['她本人的签名和答复','一张有效的车票','一位愿意替她决定的人'],correct:0,
   hint:'她已经约好了明天。票夹里规定，谁可以填写那一栏？',
   reveal:'第二天，树下没有队伍。女孩穿着袖口拆长了的雨衣，踮起脚，把一张新相纸插进卡口。|冬青：我想好了，叫「迟」。不是迟到的迟，是我来得及慢慢想的那个迟。|穗：要把你以前的信都转寄过去吗？|迟：先寄这一封。其他的，我以后自己来拿。|余舟把一只空邮袋搭到你肩上。袋子比装满的时候还沉。',
   choices:['开设一条由收件人预约的邮路','把旧邮局改成可以自己来取的阅信室'],
   effects:['下一趟投递没有固定班次。有人在门上挂起一枚小铜铃，约你星期三来。','阅信室开门第一天，没有一封信离开架子。十七个孩子在长桌前把名字写了又擦。'],
   stamp:['星期三的铜铃','阅信室借书证'],secret:'合照背面终于添上了字：「给那天在镜头后面的人。下一次，换我拍你。」'
  }
 ]
 let d,saveKey='',caseId=-1,stage=null,sequence=[],minute=4,volatile=false
 const active=()=>caseId>=0&&state==='town'&&!run&&stage===terrain&&things.some(o=>o.after==='desk')
 const current=()=>files[caseId]
 const persistCase=()=>{try{JourneyAccount.write(saveKey,JSON.stringify(d))}catch{volatile=true}}
 function load(){
  const k='sunrail.afterglow.v1.'+S.choices.map(x=>x===1?1:0).join('')
  if(k===saveKey&&d)return
  saveKey=k;volatile=false
  const blank=()=>({choices:[],found:[0,0,0,0,0,0],solved:0,opened:0})
  try{
   const a=JSON.parse(JourneyAccount.read(k)||'null')
   d=a&&Array.isArray(a.choices)&&a.choices.length<=6&&a.choices.every(j=>j===0||j===1)&&Array.isArray(a.found)&&a.found.length===6&&a.found.every(m=>Number.isInteger(m)&&m>=0&&m<=15)&&Number.isInteger(a.solved)&&Number.isInteger(a.opened)?a:blank()
  }catch{d=blank();volatile=true}
 }
 const ready=()=>active()&&(d.found[caseId]&7)===7
 const solved=()=>!!(d.solved&(1<<caseId))
 const total=m=>[1,2,4,8].filter(b=>m&b).length
 function target(){
  if(!active())return
  if(caseId<d.choices.length&&!(d.found[caseId]&8))return things.find(o=>o.after===3)
  return things.find(o=>Number.isInteger(o.after)&&o.after<3&&!(d.found[caseId]&(1<<o.after)))||things.find(o=>o.after==='desk')
 }
 function task(){
  const o=target()
  if(active()&&caseId<d.choices.length)return d.found[caseId]&8?'遗物已归档 · R 返回中央站':'寻找遗物 · '+o.title
  return !o?'余晖邮局':ready()?'R 查阅证物 · '+(solved()?'签署回执':'比对线索'):('调查 '+o.title+' · '+total(d.found[caseId]&7)+'/3')
 }
 const memory=i=>[
  S.choices[5]===0?'余舟叫出了你的名字。旧轨融化后的第三个星期，港里开始给走失的信重新编址。':'第一班海邮船出发时，余舟还在练习读你的工号。他在每封挂号信上都画了两根葱。',
  d.choices[0]?'冬青树下的共用信箱收到一张湿透的渡船票。没有人拆它，十七个人一起把它送来。':'第七份回执是一张渡船票。寄件人用铅笔写：请到雾里等我。',
  d.choices[1]?'蓝格毯上粘着三粒盐花种子。你顺着脚印一路找到了温床。':'雾灯照了一夜。清晨，渡口的玻璃上开出三朵白花，花瓣里映着诊所的窗。',
  d.choices[2]?'那棵幼树响过一次铃。邮差循声在树下找到了夜班台的交接簿。':'冬青的影子越过街道，准确地指向机库的钟。它和广场上的钟差了四分钟。',
  d.choices[3]?'夜班人的签名下压着一张唱片。纸套上写着：请找回被删去的一拍。':'复核窗口排到街尾。弦音搬来一架收音机，说想在广播里替大家点一次名。',
  d.choices[4]?'广播里沉默的那一拍，恰好够一封信掉进邮槽。':'「明天再来」播出后的第一个清晨，余舟把一把生锈的小钥匙交给了你。'
 ][i]
 function page(title,body,back='afterglow()'){$('#toast').className='';modal('after',title,body,back,'CH. 02　 /　 余晖邮局')}
 const row=s=>'<div class="row">'+s+'</div>'
 const option=(label,fn,disabled=false)=>btn(label,'After.'+fn,'option',disabled)
 const small=(label,fn,style='ghost')=>btn(label,'After.'+fn,style)
 function menu(){
  if(run||state!=='town')return
  if(S.chapter<6){
   page('余晖邮局 · 门缝里的信','<p>第一章返航六次后，开放六起独立调查。现在可以试读中央站旧档，不推进主线。</p><hr><div class="item">档案 00　/　招领一把伞<br>蓝布面，木柄，伞骨上系了一根褪色的红绳。每到雨天，它就会被人放回长椅。</div>'+option('试读 · 那把没人肯领的伞','preview()'),'journal()')
   return
  }
  load()
  if(active())return board()
  let n=d.choices.length
  const badges=d.found.reduce((sum,m)=>sum+Number(!!(m&8)),0)
  let h='<div class="split"><b>回执 '+n+' / 6　　私人遗物 '+badges+' / 6</b><small>'+(volatile?'本次会话保存':'独立档 · 自动记录')+'</small></div>'
  h+='<p>沿着一封反复退回的信，找到十七个孩子的去处。勘查期间按 R 查证物、提交判断或返回港口。</p>'
  if(n===6)h+=option('终章回信　/　'+epilogue()[0],'ending()')
  files.forEach((a,i)=>{
   if(i>n){h+='<div class="item muted">'+num(i+1)+'　封存 · 等待上一份回执</div>';return}
   h+=option(num(i+1)+'　'+a.title+'　　 '+(i<n?'已签 · '+a.stamp[d.choices[i]]:d.opened&(1<<i)?'继续勘查 →':'新案件 →'),'open('+i+')')
  })
  page('余晖邮局',h,'closeUI()')
 }
 function preview(){
  talk(1,'小满：这把伞天天都有人来认。可一说要写名字，他们就摇头。|穗：把伞撑开看看。|伞内侧密密地写着十几户人家的地址。最后一个地址，就是你们坐着的长椅。|小满：现在该怎么办？',j=>talk(-1,j?'你写上「下一位淋雨的人」。雨还没停，椅子已经空了。|次日，长椅上多了两把伞。':'你们冒雨跑完了十几条巷子。每一家都说：「我只借过一回。」|回来时，伞下蹲着一只干干净净的猫。小满笑得湿透了鞋。',menu),false,['按每个地址走一遍','在伞上写一张新标签'])
 }
 function open(i){
  if(!Number.isInteger(i)||i<0||i>=files.length||i>d.choices.length||run||S.chapter<6)return
  const a=files[i]
  let h='<small>'+a.place+'</small><p>'+a.brief+'</p><div class="item">'+memory(i)+'</div>'
  if(i<d.choices.length){
   h+='<p>'+a.choices[d.choices[i]]+'　/　'+a.effects[d.choices[i]]+'</p>'
   h+=option('回看证词与推理','review('+i+')')
   if(!(d.found[i]&8))h+=option('重访现场 · 寻找遗物','enter('+i+')')
   else h+='<div class="item">'+a.secret+'</div>'
  }else h+=option('前往 '+a.place,'enter('+i+')')
  page(num(i+1)+'　'+a.title,h)
 }
 function review(i){
  if(i<0||i>=d.choices.length)return
  const a=files[i]
  const text=[a.intro,...a.evidence.filter((_,j)=>d.found[i]&(1<<j)).map(e=>e[2]),a.reveal,a.effects[d.choices[i]]].join('|')
  talk(-1,text,()=>open(i))
 }
 function enter(i){
  if(!Number.isInteger(i)||i<0||i>=6||i>d.choices.length||run||S.chapter<6)return
  caseId=i
  const a=current()
  cleanup();build(a.style,a.map,i%2);stage=terrain
  spawnParty(0,7.25)
  const cells=[]
  for(let z=-6;z<=7;z+=.5)for(let x=-10;x<=10;x+=.5)if(valid(x,z,.57))cells.push([x,z])
  function choose(X,Z){
   const sorted=cells.filter(([x,z])=>things.every(o=>Math.hypot(x-o.p.x,z-o.p.z)>3.35))
   return sorted.sort(([x,z],[u,v])=>Math.hypot(x-X,z-Z)-Math.hypot(u-X,v-Z))[0]||[X,Z]
  }
  const desk=add('escape',...choose(0,4.5),i<d.choices.length?'返回中央站':'比对证物');desk.after='desk'
  const marks=[[-5.9,3.7],[6.5,-3.6],[-5.6,-4.3],[7.8,3.2]]
  a.evidence.forEach(([npc,title],j)=>{
   const [x,z]=choose(...marks[(j+i)%4])
   const o=add(npc<0?'loot':'npc',x,z,title,npc);o.after=j
   if(npc<0){
    const propRoot=grp(o.root)
    box(propRoot,0x4c5554,0,.19,0,.72,.38,.45)
    box(propRoot,0xe0ae68,0,.365,0,.76,.044,.49)
    box(propRoot,ivory,0,.4,0,.46,.012,.3).rotation.y=.29
    batch(propRoot)
   }
  })
  refresh()
  if(!(d.opened&(1<<i))){
   const intro=railStory(Math.min(5,i),hero)
   intro.title=a.title;intro.shots=intro.shots.slice(0,2)
   intro.shots[0].line=memory(i);intro.shots[0].title=a.place
   intro.shots[1].line=a.brief;intro.shots[1].title=a.title
   for(const q of intro.shots){q.speaker='';q.actor=hero;q.duration=Math.max(3,q.line.length/5)}
   screenStory(intro,()=>talk(-1,a.intro,()=>{d.opened|=1<<i;persistCase();toast(task())}))
  }else toast(i<d.choices.length?'寻找遗漏的私人遗物，按 R 回港':task())
 }
 function refresh(){
  for(const o of things)if(Number.isInteger(o.after)){
   const j=o.after,[npc,title]=current().evidence[j],found=d.found[caseId]&(1<<j)
   o.title=(found?'✓ ':j===3?'◇ ':'')+(npc<0?'':residents[npc]+' · ')+title
  }
  dirty=true
 }
 function leave(){caseId=-1;stage=null;town();menu()}
 function use(){
  if(!active())return false
  if(!near||panel)return true
  const j=near.after
  if(j==='desk'){if(caseId<d.choices.length)leave();else board();return true}
  if(!Number.isInteger(j))return true
  const [npc,title,words]=current().evidence[j]
  const done=()=>{
   const first=!(d.found[caseId]&(1<<j))
   d.found[caseId]|=1<<j;persistCase();refresh()
   if(first){Soundstage.fx('loot')}
   if(j===3&&first)return talk(-1,current().secret,()=>toast('遗物已归档 · '+title))
   if(ready()&&caseId===d.choices.length)board();else toast(task())
  }
  if(npc>=0)sceneDialogue(npc,words,done);else talk(-1,words,done)
  return true
 }
 function board(){
  if(!active())return menu()
  const a=current(),m=d.found[caseId],finished=caseId<d.choices.length
  let h='<small>'+a.place+'　 /　证物 '+total(m)+' / 4</small><p>'+a.brief+'</p>'
  h+=a.evidence.map((e,j)=>'<div class="item"><b>'+num(j+1)+'　'+(m&(1<<j)?e[1]:j===3?'私人遗物 · 可选':e[1]+'　/　待查')+'</b><p>'+(m&(1<<j)?e[3]:j===3?'附近有一份没有署名的遗物。':'靠近标记按 F 记录')+'</p></div>').join('')
  if(!finished&&ready())h+=option(solved()?'签署回执 →':'开始比对 · '+a.question,'puzzle()')
  if(finished)h+='<p>回执已寄出 · '+a.effects[d.choices[caseId]]+'</p>'
  h+='<hr>'+row(btn('继续调查','closeUI()','btn')+small('返回中央站','leave()')+small('重读案情','recap()'))
  page(a.title,h,'closeUI()')
 }
 function recap(){if(active())talk(-1,current().intro,board)}
 function puzzle(){
  if(!ready()||caseId!==d.choices.length)return
  if(solved())return verdict()
  sequence=[];minute=4;draw()
 }
 function draw(message=''){
  const a=current()
  let h='<div class="item">'+a.evidence.slice(0,3).map(e=>e[3]).join('<br>')+'</div>'
  if(a.mode==='clock'){
   const value=(18*60+minute+1440)%1440
   h+='<h2 style="font:52px Consolas;text-align:center;color:#ffe1a4">'+num(Math.floor(value/60))+' : '+num(value%60)+'</h2>'
   h+=row(small('− 1 分钟','pick(-1)')+small('+ 1 分钟','pick(1)')+small('打印时间','check()','btn'))
  }else if(a.code){
   h+='<h3>'+Array.from({length:a.code.length},(_,j)=>a.answers[sequence[j]]||'＿').join('　→　')+'</h3>'
   h+=row(a.answers.map((s,j)=>small(s,'pick('+j+')')).join('')+small('清除','puzzle()'))
   if(sequence.length===a.code.length)h+=option(a.mode==='order'?'倒放记录':'确认回信','check()')
  }else h+=a.answers.map((s,j)=>option(s,'pick('+j+')')).join('')
  if(message)h+='<p style="color:#ffce8a">'+message+'</p>'
  h+='<hr>'+row(small('提示','hint()')+small('返回证物册','board()'))
  page(a.question,h,'After.board()')
 }
 function pick(j){
  if(!ready()||panel!=='after'||solved())return
  const a=current()
  if(a.mode==='clock')minute=(minute+j+60)%60
  else if(a.code){
   if(sequence.length>=a.code.length)sequence=[]
   if(a.mode==='order'&&sequence.includes(j))return draw('一件证物只能放一次。')
   sequence.push(j)
   if(a.mode==='morse')Soundstage.signal(!!j)
  }else{sequence=[j];return check()}
  draw()
 }
 function hint(){if(active())draw(current().hint)}
 function check(){
  if(!ready()||caseId!==d.choices.length||solved())return
  const a=current()
  const right=a.mode==='clock'?minute===a.minute:a.code?sequence.join(',')===a.code.join(','):sequence[0]===a.correct
  if(!right){sequence=[];Soundstage.fx('block',.64,.7);return draw('这与记录对不上。'+a.hint)}
  d.solved|=1<<caseId;persistCase();Soundstage.fx('loot');verdict()
 }
 function verdict(){
  const i=caseId,a=current()
  talk(-1,a.reveal,j=>{
   if(!active()||i!==caseId||i!==d.choices.length||!(j===0||j===1))return board()
   d.choices.push(j);persistCase()
   const m=d.found[i]&8
   page('回执已寄出 · '+a.stamp[j],'<div class="item"><b>'+a.choices[j]+'</b><p>'+a.effects[j]+'</p></div><p>'+(m?a.secret:'私人遗物仍留在现场，以后可以回来找。')+'</p><hr>'+row(small(i===5?'读终章回信':'返回邮局，查收下一案',i===5?'ending()':'leave()','btn')+btn('留在现场','closeUI()')),'After.leave()')
  },false,a.choices)
 }
 function epilogue(){
  const [a,b,c,e,f,g]=d.choices,secret=d.found.every(m=>m&8)
  return [g?'一张留空的借书证':'星期三才响的铃',
   (g?'阅信室有十七把椅子。迟搬来第十八把，留给随时可能进来躲雨的陌生人。':'星期三早上，邮局门口响起一声很轻的铃。迟预约了第一次投递，地址是去年的自己。')+
   '|'+(a?'共用信箱挂在树上。':'纸管里传来十七种不同的问候。')+(b?'候船椅上的毛毯已经补了三回。':'老渡口的灯依然亮着，偶尔有船来借个火。')+
   '|'+(c?'新树结出第一枚门铃。铜叔说这是他见过最懒的水果。':'孩子们轮流替墙上的冬青描影子。夏天时，他们坚持要把树冠画得再大一点。')+
   '|'+(e?'换班的人都开始写自己的名字了。':'慢钟被留在原处，下面钉着一块公示牌。')+(f?'广播每天留出一拍，给那些还没来得及开口的人。':'每到六点，收音机里就会传出一条新的寻人启事。')+
   '|余舟：邮递员小姐，今天有没有我的信？|穗：有。你自己寄的，今天才许拆。|信上写着：「要是她又忘了吃早饭，就帮我把这一碗端到邮局。」'+
   (secret?'|六件遗物摊开，背面的痕迹恰好拼成一张新照片。|照片最远处，有个年轻的邮差正笑着往镜头里跑。这一次，她赶上了。':'')]
 }
 function ending(){
  if(!d||d.choices.length!==6)return
  if(active()){caseId=-1;stage=null;town()}
  const [title,line]=epilogue()
  talk(-1,line,()=>page('第二章完 · '+title,'<p>六份回执都找到了收件人。</p>'+files.map((a,i)=>'<div class="item"><b>'+a.stamp[d.choices[i]]+'</b>　'+a.effects[d.choices[i]]+'</div>').join('')+option('回到余晖邮局','menu()')))
 }
 return {active,menu,preview,open,enter,board,leave,review,recap,target,task,use,puzzle,pick,check,hint,ending,location:()=>current()?.place}
})()
function afterActive(){return After.active()}
function afterUse(){return After.use()}
function afterTarget(){return After.target()}
function afterTask(){return After.task()}
function afterLocation(){return After.location()}
function afterglow(){After.menu()}
