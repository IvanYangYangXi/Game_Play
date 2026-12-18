(function(){'use strict';
function createLocalUsage(w, app) {
    const key = 'sq.usage.v1', limit = 800, ttl = 7 * 86400000;
    const pending = [];
    let volatile = [], timer, closed = false, persistent = true;
    const safe = (s)=>/^[a-zA-Z0-9._-]{1,80}$/.test(s) ? s : 'other';
    const now = ()=>w.Date.now();
    function read() {
        let rows = [];
        try {
            const raw = JSON.parse(w.localStorage.getItem(key) || '[]');
            if (Array.isArray(raw)) rows = raw;
        } catch  {
            persistent = false;
        }
        return [
            ...rows,
            ...volatile
        ].filter((r)=>r && r.at > now() - ttl).slice(-limit);
    }
    let enabled = true;
    try {
        enabled = w.localStorage.getItem(key + '.off') !== '1';
    } catch  {
        persistent = false;
    }
    function flush() {
        if (timer !== undefined) w.clearTimeout(timer);
        timer = undefined;
        if (!pending.length) return;
        const rows = [
            ...read(),
            ...pending
        ].slice(-limit);
        try {
            if (w.localStorage.getItem(key + '.off') === '1') {
                pending.length = 0;
                enabled = false;
                return;
            }
            w.localStorage.setItem(key, JSON.stringify(rows));
            volatile = [];
            persistent = true;
        } catch  {
            persistent = false;
            volatile = [
                ...volatile,
                ...pending
            ].slice(-limit);
        }
        pending.length = 0;
    }
    function record(kind, name, ms = 0, status = 200, bytes = null, source = 'local') {
        if (closed || !enabled) return;
        pending.push({
            at: now(),
            app: safe(app),
            kind,
            name: safe(name),
            ms: Math.max(0, Math.round(ms)),
            status: Number(status) || 0,
            bytes,
            source: safe(source)
        });
        if (pending.length >= 48) flush();
        else if (timer === undefined) timer = w.setTimeout(flush, 1500);
    }
    async function measure(source, name, fn) {
        const start = now();
        try {
            const value = await fn();
            record('cloud', name, now() - start, 200, null, source);
            return value;
        } catch (err) {
            record('cloud', name, now() - start, Number(err?.status) || 0, null, source);
            throw err;
        }
    }
    function timing(entry) {
        if (!enabled || closed) return;
        let url;
        try {
            url = new URL(entry.name);
        } catch  {
            return;
        }
        if (url.origin !== w.location.origin || !/^https?:$/.test(url.protocol)) return;
        const name = url.pathname.split('/').pop() || '';
        if (!/^[a-z0-9._-]+\.(glb|gltf|webp|ktx2|png|jpe?g|ogg|mp3|wav|js|css|wasm|mp4)$/i.test(name)) return;
        const bytes = Number.isFinite(entry.transferSize) ? entry.transferSize : null;
        const source = bytes === 0 && entry.decodedBodySize > 0 ? 'browser-cache' : bytes ? 'network' : 'unknown';
        record('asset', name, entry.duration, entry.responseStatus || 0, bytes, source);
    }
    let observer;
    try {
        observer = new w.PerformanceObserver((list)=>list.getEntries().forEach((e)=>timing(e)));
        observer.observe({
            type: 'resource',
            buffered: true
        });
    } catch  {}
    function hidden() {
        if (w.document.hidden) flush();
    }
    w.addEventListener('pagehide', flush);
    w.document.addEventListener('visibilitychange', hidden);
    function report() {
        flush();
        const rows = read(), cloud = rows.filter((r)=>r.kind === 'cloud'), assets = rows.filter((r)=>r.kind === 'asset');
        const windows = new Set(cloud.filter((r)=>r.source === 'cloudbase-rpc' && r.status === 200).map((r)=>Math.floor(r.at / 300000)));
        return {
            schema: 1,
            generatedAt: now(),
            enabled,
            persistent,
            limit,
            summary: {
                calls: cloud.length,
                failed: cloud.filter((r)=>r.status < 200 || r.status >= 400).length,
                rpcFiveMinuteWindows: windows.size,
                observedBytes: assets.reduce((n, r)=>n + (r.bytes || 0), 0),
                browserHits: assets.filter((r)=>r.source === 'browser-cache').length,
                memoryHits: rows.filter((r)=>r.kind === 'cache' && r.source === 'hit').length,
                unknownTransfers: assets.filter((r)=>r.source === 'unknown').length
            },
            rows
        };
    }
    function clear() {
        pending.length = volatile.length = 0;
        try {
            w.localStorage.removeItem(key);
        } catch  {
            persistent = false;
        }
    }
    function toggle(on) {
        enabled = on;
        try {
            w.localStorage.setItem(key + '.off', on ? '0' : '1');
        } catch  {
            persistent = false;
        }
        if (!on) {
            pending.length = 0;
            volatile = [];
        }
    }
    function dispose() {
        closed = true;
        observer?.disconnect();
        flush();
        w.removeEventListener('pagehide', flush);
        w.document.removeEventListener('visibilitychange', hidden);
    }
    return {
        report,
        measure,
        clear,
        toggle,
        dispose,
        cache: (name, source, ms = 0)=>record('cache', name, ms, source === 'error' ? 0 : 200, null, source)
    };
}


function createAssetCache(options) {
    const items = new Map();
    const limit = Math.max(1, Math.floor(options.limit) || 1);
    let pinned = new Set();
    function drop(key) {
        const item = items.get(key);
        if (!item) return;
        items.delete(key);
        if (item.ready) options.dispose?.(item.value, key);
        options.log?.(key, 'evict', 0);
    }
    function trim() {
        let count = [
            ...items.values()
        ].filter((v)=>v.ready).length;
        for (const [key, item] of items){
            if (count <= limit) break;
            if (item.ready && !pinned.has(key)) {
                drop(key);
                count--;
            }
        }
    }
    function load(key, loader) {
        const old = items.get(key);
        if (old) {
            items.delete(key);
            items.set(key, old);
            options.log?.(key, old.ready ? 'hit' : 'joined', 0);
            return old.promise;
        }
        const start = Date.now();
        const promise = Promise.resolve().then(loader).then((value)=>{
            if (items.get(key) !== item) {
                options.dispose?.(value, key);
                throw new Error('Asset invalidated during load');
            }
            item.value = value;
            item.ready = true;
            options.log?.(key, 'loaded', Date.now() - start);
            trim();
            if (!items.has(key)) throw new Error('Asset evicted during load');
            return value;
        }, (err)=>{
            if (items.get(key) === item) items.delete(key);
            options.log?.(key, 'error', Date.now() - start);
            throw err;
        });
        const item = {
            promise,
            ready: false
        };
        items.set(key, item);
        return promise;
    }
    return {
        load,
        pin (keys) {
            pinned = new Set(keys);
            trim();
        },
        drop,
        clear () {
            for (const k of [
                ...items.keys()
            ])drop(k);
        },
        size: ()=>items.size
    };
}


const app=document.currentScript?.dataset.app||'workshop';
const stats=createLocalUsage(window,app);
function show(){
  const el=document.createElement('dialog');
  el.setAttribute('aria-label','本机用量日志');
  el.style.cssText='margin:auto;width:min(92vw,530px);box-sizing:border-box;max-height:88dvh;overflow:auto;background:#102634;color:#fff5da;border:1px solid #cdb57b;border-radius:18px;padding:20px;text-align:left;font:14px/1.6 system-ui,sans-serif;box-shadow:0 16px 70px #0009;touch-action:pan-y';
  function render(){
    const {summary:s,rows,enabled,persistent}=stats.report();
    const mb=n=>(n/1048576).toFixed(2)+' MiB';
    el.replaceChildren();
    function line(value,style=''){
      const p=document.createElement('div');p.style.cssText=style;p.textContent=value;el.append(p);return p
    }
    line('本机用量日志','font-size:20px;color:#ffdf96;font-weight:bold');
    line('本站 · 近 7 天最近 '+rows.length+' 条 · '+(enabled?'记录中':'已暂停')+(persistent?'':' · 仅内存'),'color:#bbd3de;margin:4px 0 12px');
    line('云请求 '+s.calls+' 次　失败 '+s.failed+' 次');
    line('CloudBase 数据库请求覆盖 '+s.rpcFiveMinuteWindows+' 个五分钟时段');
    line('可测传输 '+mb(s.observedBytes)+'　浏览器缓存 '+s.browserHits+' 次');
    line('资源复用 '+s.memoryHits+' 次　传输未知 '+s.unknownTransfers+' 次');
    line('传输量较大的资源','color:#ffdf96;margin:12px 0 4px;font-weight:bold');
    const sizes=new Map();
    for(const r of rows)if(r.kind==='asset'&&r.bytes>0)sizes.set(r.name,(sizes.get(r.name)||0)+r.bytes);
    for(const [name,size] of [...sizes].sort((a,b)=>b[1]-a[1]).slice(0,5))line(name+'  ·  '+mb(size),'overflow-wrap:anywhere');
    if(!sizes.size)line('暂无可测流量');
    line('仅记录此浏览器观察到的请求和静态文件，不上传。五分钟时段按成功的数据库请求估算，不含其他设备和后台任务。实际扣点以云平台账单为准。','color:#bad1dc;font-size:12px;margin:12px 0');
    function button(title,action){
      const b=document.createElement('button');b.type='button';b.textContent=title;b.onclick=action;
      b.style.cssText='display:inline-block;min-height:40px;cursor:pointer;padding:7px 11px;border-radius:9px;background:#274757;color:white;border:1px solid #77939d;margin:4px 6px 2px 0;font:inherit';el.append(b);return b;
    }
    const save=button('导出 JSON',()=>{
      const a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob([JSON.stringify(stats.report(),null,2)],{type:'application/json'}));
      a.download='shanque-usage-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
    });
    save.style.background='#ffdf96';save.style.color='#102634';
    button(enabled?'暂停记录':'继续记录',()=>{stats.toggle(!enabled);render()});
    button('清空',()=>{if(confirm('清空本站的本机用量日志？游戏存档会保留。')){stats.clear();render()}});
    button('关闭',()=>el.close());
  }
  el.onclose=()=>el.remove();
  el.addEventListener('keydown',e=>e.stopPropagation());
  document.body.append(el);render();el.showModal()
}
window.SQUsage=Object.assign(stats,{show,createAssetCache});
document.querySelector('[data-usage]')?.addEventListener('click',show);
})();
