// Sunrail web entry. Only story, school and afterglow slots follow the account.
const JourneyAccount = (() => {
  const id='chronicles_the_seventh_sunrise'
  const chapter='sunrail.chapter.v1', school='sunrail.school.v1'
  const allowed=k=>k===chapter||k===school||/^sunrail\.afterglow\.v1\.[01]{0,6}$/.test(k)
  const slots=Object.create(null)
  let user=null,api,queue,blocked=false,expired=false,localError=false,issue='',available=false,supportsEmail=false
  const read=k=>user?slots[k]??null:localStorage.getItem(k)
  const status=message=>{
    issue=message
    const label=document.querySelector('[data-journey-status]')
    if(label)label.textContent=message
  }
  const summary=()=>user?(issue||('云端存档')):(issue||'免登录 · 本机存档')
  function flush(keepalive=false){return queue?queue.flush(keepalive):Promise.resolve(true)}
  function write(k,value){
    if(!allowed(k))throw new Error('不是旅程存档')
    if(!user){localStorage.setItem(k,value);return}
    if(slots[k]===value)return
    slots[k]=value
    queue.changed()
  }
  function valid(data){
    if(!data)return false
      if(data.version!==1||!data.slots||typeof data.slots!=='object')throw new Error('存档格式不兼容')
      for(const [k,v] of Object.entries(data.slots)){
        if(!allowed(k)||typeof v!=='string')throw new Error('无效的旅程存档')
        const record=JSON.parse(v)
        if(k===chapter&&(!Array.isArray(record.choices)||!Array.isArray(record.level)||!Array.isArray(record.bag)))throw new Error('主线存档异常')
      }
    return true
  }
  async function restore(account){
    if(expired)return
    const loaded=await api.cloud.load('main')
    if(expired)return
    if(loaded.data!=null&&!valid(loaded.data))throw Error('无效存档')
    let journal,draft
    try{
      journal={storage:localStorage,key:'sq.pending.v1:'+id+':'+account.id+':main'}
      draft=ShanQueWorkshop.recoverDraft(loaded,journal,valid)
    }catch{
      journal=undefined;localError=true
      status('本机备份不可用，请确认云同步结果')
    }
    Object.assign(slots,(draft?.data||loaded.data)?.slots)
    user=account
    queue=ShanQueWorkshop.saveQueue({version:1,slots},loaded.revision,{
      journal,restored:draft?.conflict===false,delayMs:2000,
      after(ms,fn){const timer=setTimeout(fn,ms);return ()=>clearTimeout(timer)},
      send:(data,revision,keepalive)=>api.cloud.save(data,revision,'main',keepalive),
      onLocalError(){localError=true;status('本机备份失败')},
      onState(state){
        blocked=['expired','conflict','rejected'].includes(state)
        const label={pending:'等待同步',saved:'已同步到云端',offline:'未同步 · 网络恢复后可手动重试',
          expired:'登录已过期',conflict:'另一设备已更新，请重新载入',rejected:'云端未接受存档'}[state]
        status(label+(state==='saved'?'':localError?' · 本机备份失败':' · 已暂存本机'))
        if(sheet.open)render()
        if((state==='offline'||blocked)&&typeof toast==='function')toast(issue)
      }
    })
    if(draft?.conflict)status('已读取云端进度，未同步版本已独立备份')
  }
  async function connect(){
    if(location.protocol==='file:')return
    if(window.workshop?.domestic){
      const account=await workshop.current()
      if(expired)return
      if(account&&!account.guest){
        api={auth:workshop,cloud:workshop.servicesFor(account.id).cloud}
        await restore(account)
      }
      if(!expired)available=true
      return
    }
    const r=await fetch('./game.json',{cache:'no-store',signal:AbortSignal.timeout(4000)})
    if(expired)return
    if(!r.ok)throw new Error('未配置服务')
    const cfg=(await r.json()).cloud
    if(cfg.gameId!==id)throw new Error('游戏配置不匹配')
    const base=(cfg.endpoint||'')+'/api/game/'+id
    const probe=async()=>{
      const res=await fetch(base+'/health',{cache:'no-store',credentials:'include',signal:AbortSignal.timeout(10000)})
      if(!res.ok)throw Object.assign(Error('账号服务未连接'),{status:res.status})
      return res
    }
    const check=window.SQUsage?await SQUsage.measure('game-api','health',probe):await probe()
    const health=check.ok?await check.json():null
    if(expired)return
    if(health?.gameId!==id)throw new Error('账号服务未连接')
    api=ShanqueCloud.createGameClient(base)
    supportsEmail=health.emailVerification===true
    const account=await api.auth.current()
    if(expired)return
    if(account&&!account.guest){
      const named=window.workshop?await workshop.current():account
      if(named?.id!==account.id)throw Error('请刷新账号')
      await restore(named)
    }
    if(!expired)available=true
  }
  const ready=Promise.resolve().then(()=>ShanQueWorkshop.deadline(connect(),5500)).catch(()=>{
    expired=true;available=false;issue='云端未连接 · 本机游客进度'
  })
  addEventListener('pagehide',()=>{void flush(true)})
  document.addEventListener('visibilitychange',()=>{if(document.hidden)void flush(true)})
  const sheet=document.createElement('dialog')
  sheet.id='journey-account'
  sheet.innerHTML=`<form>
    <header><span>浮灯港邮务局　 /　 旅程档案</span><button type="button" aria-label="关闭" data-close>×</button></header>
    <h2>邮箱登录</h2><p data-description></p>
    <div data-fields>
      <label>邮箱<input name="email" type="email" autocomplete="email" maxlength="254" placeholder="你的邮箱地址" required></label>
      <label>密码<input name="password" type="password" autocomplete="current-password" minlength="6" maxlength="128" placeholder="至少 6 位" required></label>
      <label class="take"><input type="checkbox" name="take">云端还没有存档时，带上本机进度</label>
    </div>
    <div data-confirm hidden>
      <button type="button" data-resend>重新发送确认邮件</button>
    </div>
    <output aria-live="polite"></output>
    <button type="button" data-sync>立即同步</button>
    <button type="button" data-alias>游戏昵称</button>
    <button type="button" data-forgot>忘记密码？</button>
    <button type="submit" class="primary">登录并读取旅程</button>
    <button type="button" data-mode>注册邮箱账号</button>
    <button type="button" data-recover>未收到确认邮件？</button>
    <button type="button" data-close>免登录游玩</button>
  </form>`
  document.body.append(sheet)
  const q=s=>sheet.querySelector(s),form=q('form'),message=q('output')
  let register=false,working=false,confirming=false,nextSend=0
  const confirmPath=location.pathname.startsWith('/Game_Play/')?'/Game_Play/confirm/':'/confirm/'
  function throttle(){
    const remaining=Math.ceil((nextSend-Date.now())/1000)
    q('[data-resend]').disabled=working||remaining>0
    q('[data-resend]').textContent=remaining>0?'重新发送（'+remaining+' 秒）':'重新发送确认邮件'
    if(remaining>0)setTimeout(throttle,1000)
  }
  function confirmView(text){
    confirming=true;register=false;form.elements.password.value=''
    render();message.textContent=text;form.elements.email.focus()
  }
  q('[data-recover]').onclick=()=>{if(!working)confirmView('填写注册邮箱，选择「重新发送确认邮件」。')}
  q('[data-resend]').onclick=async()=>{
    if(working||nextSend>Date.now()||!form.elements.email.reportValidity())return
    working=true;q('[data-resend]').disabled=true;message.textContent='正在重新发送…'
    try{
      await api.auth.resendSignup(form.elements.email.value.trim(),confirmPath)
      nextSend=Date.now()+60000
      message.textContent='若邮箱仍待确认，请查收最新邮件。已经确认过？返回密码登录即可。'
    }catch(err){message.textContent=err.message;if(err.status===429)nextSend=Date.now()+60000}
    finally{working=false;throttle()}
  }
  q('[data-forgot]').onclick=()=>location.assign('../#forgot')
  q('[data-sync]').onclick=async()=>{
    if(!user||working||blocked)return
    working=true
    try{await flush()}finally{working=false;render()}
  }
  q('[data-alias]').onclick=async()=>{if(!working&&user){user=await workshop.editName(user);render()}}
  function render(){
    q('[data-sync]').hidden=!user||blocked
    q('[data-alias]').hidden=!user||!window.workshop
    q('[data-forgot]').hidden=!!user||!window.workshop
    q('[data-confirm]').hidden=!confirming
    q('[data-recover]').hidden=!supportsEmail||!available||!!user||confirming
    form.elements.password.parentElement.hidden=confirming
    q('h2').textContent=confirming?'确认注册邮箱':!available?'本机旅程':user?'我的旅程':register?'邮箱注册':'邮箱登录'
    q('[data-description]').textContent=!available?'当前进度保存在此浏览器。':user?user.name+' · '+summary():'与暖阳牧场共用一个账号，两款游戏分别保存进度。'
    q('[data-fields]').hidden=!!user||!available
    for(const input of form.querySelectorAll('input'))input.disabled=!!user
    form.elements.password.disabled=!!user||confirming
    form.elements.password.autocomplete=register?'new-password':'current-password'
    q('[data-mode]').hidden=!!user||!available||confirming
    q('[data-mode]').textContent=confirming?'返回密码登录':register?'已有账号，去登录':'注册邮箱账号'
    q('.primary').textContent=confirming?'已确认，去登录':user?'保存并退出登录':register&&supportsEmail?'发送确认邮件':register?'注册并进入游戏':'登录并读取旅程'
    q('.primary').hidden=!available
    q('.primary').disabled=!available||blocked
    q('form > button:last-child').textContent=user?'返回标题':'免登录游玩'
    message.textContent=available?issue:'账号服务暂未连接，可免登录游玩。'
  }
  function open(){if(available&&window.workshop?.domestic&&!user){location.assign("../#account");return}confirming=false;register=false;form.reset();render();sheet.showModal()}
  q('[data-mode]').onclick=()=>{if(!working){register=confirming?false:!register;confirming=false;render();message.textContent=''}}
  sheet.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>{
    if(working)return
    sheet.close()
    if(!user&&b.parentElement===form)start()
  })
  sheet.addEventListener('cancel',e=>{if(working)e.preventDefault()})
  sheet.addEventListener('keydown',e=>e.stopPropagation())
  sheet.addEventListener('keyup',e=>e.stopPropagation())
  form.onsubmit=async e=>{
    e.preventDefault()
    if(!available||working||blocked)return
    if(confirming){confirming=false;render();form.elements.password.focus();return}
    working=true;q('.primary').disabled=true;message.textContent='正在连接山雀云…'
    try{
      if(user){
        if(!await flush())throw new Error(issue||'请稍后重试')
        await api.auth.logout()
      }else{
        const name=form.elements.email.value.trim(),password=form.elements.password.value
        const account=register?await api.auth.register(name,password,confirmPath):await api.auth.login(name,password)
        const session=await api.auth.current()
        if(session?.id!==account.id)throw new Error('浏览器未保留登录，请在同站点打开游戏。')
        if(form.elements.take.checked){
          const loaded=await api.cloud.load('main')
          if(loaded.revision===0){
            const entries=Object.create(null)
            for(let i=0;i<localStorage.length;i++){
              const k=localStorage.key(i)
              if(allowed(k))entries[k]=localStorage.getItem(k)
            }
            if(Object.keys(entries).length)await api.cloud.save({version:1,slots:entries},0,'main')
          }
        }
      }
      location.reload()
    }catch(err){
      working=false;q('.primary').disabled=blocked
      if(err.code==='email_pending'||err.code==='email_unconfirmed'){
        if(err.code==='email_pending'){nextSend=Date.now()+60000;throttle()}
        confirmView('请点击最新邮件中的确认链接，再回到游戏用邮箱和密码登录。');return
      }
      message.textContent=err.name==='TypeError'?'未能连接，请稍后重试':err.message
    }
  }
  return {read,write,open,ready,summary,logged:()=>!!user,online:()=>available}
})()
