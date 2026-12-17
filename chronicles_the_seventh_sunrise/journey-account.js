// Sunrail web entry. Only story, school and afterglow slots follow the account.
const JourneyAccount = (() => {
  const id='chronicles_the_seventh_sunrise'
  const chapter='sunrail.chapter.v1', school='sunrail.school.v1'
  const allowed=k=>k===chapter||k===school||/^sunrail\.afterglow\.v1\.[01]{0,6}$/.test(k)
  const slots=Object.create(null)
  let user=null,api,revision=0,dirty=false,writing=null,timer,blocked=false,issue='',available=false
  const read=k=>user?slots[k]??null:localStorage.getItem(k)
  const status=message=>{
    issue=message
    const label=document.querySelector('[data-journey-status]')
    if(label)label.textContent=message
  }
  const summary=()=>user?(issue||'云端存档'):'免登录 · 本机存档'
  function flush(keepalive=false){
    clearTimeout(timer)
    if(blocked)return Promise.resolve(false)
    if(writing)return writing
    if(!user||!dirty)return Promise.resolve(true)
    writing=(async()=>{
      while(dirty){
        dirty=false
        try{
          const result=await api.cloud.save({version:1,slots},revision,'main',keepalive)
          revision=result.revision
        }catch(err){
          dirty=true
          if([401,409,413].includes(err.status)){
            blocked=true
            status(err.status===413?'存档过大，未同步':'账号或版本已变化，请重新载入')
          }else{
            status('暂未同步 · 正在重试')
            timer=setTimeout(()=>flush(),4500)
          }
          if(typeof toast==='function')toast(issue)
          return false
        }
      }
      status('已同步到云端')
      return true
    })().finally(()=>{writing=null})
    return writing
  }
  function write(k,value){
    if(!allowed(k))throw new Error('不是旅程存档')
    if(!user){localStorage.setItem(k,value);return}
    slots[k]=value;dirty=true
    if(!blocked){status('正在同步…');clearTimeout(timer);timer=setTimeout(()=>flush(),260)}
  }
  async function restore(account){
    const loaded=await api.cloud.load('main')
    if(loaded.data){
      const data=loaded.data
      if(data.version!==1||!data.slots||typeof data.slots!=='object')throw new Error('存档格式不兼容')
      for(const [k,v] of Object.entries(data.slots)){
        if(!allowed(k)||typeof v!=='string')throw new Error('无效的旅程存档')
        const record=JSON.parse(v)
        if(k===chapter&&(!Array.isArray(record.choices)||!Array.isArray(record.level)||!Array.isArray(record.bag)))throw new Error('主线存档异常')
      }
      Object.assign(slots,data.slots)
    }
    revision=loaded.revision;user=account
  }
  async function connect(){
    if(location.protocol==='file:')return
    const r=await fetch('./game.json',{cache:'no-store',signal:AbortSignal.timeout(4000)})
    if(!r.ok)throw new Error('未配置服务')
    const cfg=(await r.json()).cloud
    if(cfg.gameId!==id)throw new Error('游戏配置不匹配')
    const base=(cfg.endpoint||'')+'/api/game/'+id
    const check=await fetch(base+'/health',{cache:'no-store',credentials:'include',signal:AbortSignal.timeout(10000)})
    if(!check.ok||(await check.json()).gameId!==id)throw new Error('账号服务未连接')
    api=ShanqueCloud.createGameClient(base)
    available=true
    const account=await api.auth.current()
    if(account&&!account.guest)await restore(account)
  }
  const ready=connect().catch(()=>{issue='云端未连接，当前使用本机进度'})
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
    <output aria-live="polite"></output>
    <button type="submit" class="primary">登录并读取旅程</button>
    <button type="button" data-mode>注册邮箱账号</button>
    <button type="button" data-close>免登录游玩</button>
  </form>`
  document.body.append(sheet)
  const q=s=>sheet.querySelector(s),form=q('form'),message=q('output')
  let register=false,working=false
  function render(){
    q('h2').textContent=!available?'本机旅程':user?'我的旅程':register?'邮箱注册':'邮箱登录'
    q('[data-description]').textContent=!available?'当前进度保存在此浏览器。':user?user.name+' · '+summary():'与暖阳牧场共用一个账号，两款游戏分别保存进度。'
    q('[data-fields]').hidden=!!user||!available
    for(const input of form.querySelectorAll('input'))input.disabled=!!user
    form.elements.password.autocomplete=register?'new-password':'current-password'
    q('[data-mode]').hidden=!!user||!available
    q('[data-mode]').textContent=register?'已有账号，去登录':'注册邮箱账号'
    q('.primary').textContent=user?'保存并退出登录':register?'注册并进入游戏':'登录并读取旅程'
    q('.primary').hidden=!available
    q('.primary').disabled=!available||blocked
    q('form > button:last-child').textContent=user?'返回标题':'免登录游玩'
    message.textContent=available?issue:'账号服务暂未连接，可免登录游玩。'
  }
  function open(){register=false;form.reset();render();sheet.showModal()}
  q('[data-mode]').onclick=()=>{if(!working){register=!register;render()}}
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
    working=true;q('.primary').disabled=true;message.textContent='正在连接山雀云…'
    try{
      if(user){
        if(!await flush())throw new Error(issue||'请稍后重试')
        await api.auth.logout()
      }else{
        const name=form.elements.email.value.trim(),password=form.elements.password.value
        const account=await api.auth[register?'register':'login'](name,password)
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
      message.textContent=err.name==='TypeError'?'未能连接，请稍后重试':err.message
    }
  }
  return {read,write,open,ready,summary,logged:()=>!!user,online:()=>available}
})()
