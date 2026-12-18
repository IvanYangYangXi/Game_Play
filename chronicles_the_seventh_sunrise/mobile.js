// Keep the game, projected markers and touch deck in one CSS-pixel viewport.
const RailMobile = (() => {
  const root=document.documentElement, canvas=document.getElementById('world');
  const dialog=document.createElement('dialog');
  dialog.id='rail-entry';
  dialog.setAttribute('aria-labelledby','rail-heading');
  document.body.append(dialog);
  const apple=/iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
  const standalone=()=>navigator.standalone || matchMedia('(display-mode: standalone)').matches ||
    matchMedia('(display-mode: fullscreen)').matches;
  const active=()=>document.fullscreenElement || document.webkitFullscreenElement;
  let choosing=false, pending=0, width=innerWidth, height=innerHeight;
  function fit(){
    pending=0;
    if(!canvas.clientWidth||!canvas.clientHeight)return;
    resize();
  }
  function schedule(){
    if(!pending)pending=requestAnimationFrame(fit);
  }
  function settle(){
    schedule();
    setTimeout(schedule,260);
  }
  function buffer(){
    const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;
    width=w;height=h;
    const ratio=qualityStats().dpr;
    renderer.setDrawingBufferSize(w,h,ratio);
    renderer.setScissorTest(false);
    renderer.setViewport(0,0,w,h);
    dirty=true;
  }
  function init(){
    if(window.ResizeObserver)new ResizeObserver(schedule).observe(canvas);
    window.visualViewport?.addEventListener('resize',schedule);
    for(const ev of ['orientationchange','pageshow'])window.addEventListener(ev,settle);
    for(const ev of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(ev,()=>{
      settle();
      const b=document.querySelector('[data-pad="full"] span');
      if(b)b.textContent=active()?'退出':'全屏';
    });
    canvas.addEventListener('webglcontextrestored',settle);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)settle()});
    // Native double-tap zoom and selection must not compete with multi-touch attacks.
    const control=e=>e.target.closest?.('#touch-deck,#world,#ui .party');
    for(const type of ['touchstart','touchmove','gesturestart','contextmenu']){
      document.addEventListener(type,e=>{
        if(e.cancelable && TouchDeck.on && !panel && control(e) && !e.target.closest?.('[data-pad="full"]'))e.preventDefault();
      },{capture:true,passive:false});
    }
    window.addEventListener('keydown',e=>{if(dialog.open)e.stopImmediatePropagation()},true);
    dialog.oncancel=e=>{if(choosing)e.preventDefault()};
    dialog.addEventListener('close',()=>{stopKeys();schedule()});
    schedule();
  }
  function choose(){
    choosing=true;
    dialog.innerHTML='<small>浮灯港　 /　 出发准备</small><h2 id="rail-heading">选择操作方式</h2>'+
      '<div class="rail-modes"><button type="button" data-choice="on"><b>触屏模式</b><span>左手摇杆 · 右手技能</span></button>'+
      '<button type="button" data-choice="off"><b>键鼠模式</b><span>WASD 移动 · 鼠标攻击</span></button></div>'+
      '<p>进入游戏后，可在暂停菜单中切换。</p>';
    dialog.querySelector('[data-choice="'+(TouchDeck.on?'on':'off')+'"]').autofocus=true;
    dialog.showModal();
    return new Promise(resolve=>{
      dialog.onclick=e=>{
        const choice=e.target.closest('[data-choice]')?.dataset.choice;
        if(!choice)return;
        dialog.onclick=null;choosing=false;
        dialog.close();TouchDeck.set(choice);stopKeys();settle();resolve();
      }
    });
  }
  function help(){
    if(dialog.open)return;
    if(!panel && state!=='title')pause();
    const tip=apple?'用 Safari 打开游戏，点「分享」→「添加到主屏幕」，如有「作为网页 App 打开」请开启，再从主屏幕启动。':'请在系统浏览器中打开游戏，允许全屏，或从浏览器菜单安装到主屏幕后启动。';
    dialog.innerHTML='<small>浮灯港　 /　 显示设置</small><h2 id="rail-heading">浏览器未允许全屏</h2><p>'+tip+'</p><p>若当前使用其他浏览器，请先保存进度。游客存档仅保留在原浏览器。</p><button type="button">知道了</button>';
    dialog.onclick=e=>{if(e.target.closest('button'))dialog.close()};
    dialog.showModal();
  }
  async function fullscreen(){
    if(active()){
      try{await (document.exitFullscreen||document.webkitExitFullscreen).call(document)}catch{toast('请使用浏览器菜单退出全屏')}
      return
    }
    if(standalone()){toast('已在独立窗口中运行');return}
    const request=root.requestFullscreen||root.webkitRequestFullscreen;
    if(!request)return help();
    try{
      if(root.requestFullscreen)await root.requestFullscreen({navigationUI:'hide'});
      else {root.webkitRequestFullscreen();setTimeout(()=>{if(!active())help()},700)}
      settle();
    }catch{help()}
  }
  return {init,choose,fullscreen,buffer,schedule,get width(){return width},get height(){return height},aspect:()=>width/Math.max(1,height)};
})();
