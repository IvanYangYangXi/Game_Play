(async () => {
  const version = new URL(document.currentScript.src).search
  const frame = document.querySelector('iframe')
  const loading = document.querySelector('#loading')
  const warning = document.querySelector('#warning')
  const key = 'kao-chang-diary:run:v1'
  async function read(file) {
    const response = await fetch('./' + file + version)
    if (!response.ok) throw Error(file)
    return file.endsWith('json') ? response.json() : response.text()
  }
  const [html, art, {docs,config}] = await Promise.all(['template.html','art.json','layout.json'].map(read))
  let memory = {}, started = false, time = 0, last = null
  try { memory = JSON.parse(localStorage.getItem(key)) || {} }
  catch { warning.textContent = '本机存档读取失败' }
  function send(data) { frame.contentWindow.postMessage(data, '*') }
  function step(now) {
    if (last !== null) time += Math.min(0.1,(now-last)/1000)
    last = now
    send({type:'step',time})
    requestAnimationFrame(step)
  }
  document.addEventListener('visibilitychange', () => { last = null })
  window.addEventListener('message', event => {
    if (event.source !== frame.contentWindow || !event.data) return
    const {type,id,value} = event.data
    if (type === 'template-ready' && !started) {
      started = true
      bounds()
      send({type:'init',page:'',docs,input:{config,memory}})
      requestAnimationFrame(step)
    }
    if (type !== 'template-event' || !started) return
    if (id === 'phase') {
      loading.hidden = true
      frame.dataset.phase = value
    }
    if (id === 'persist' && value && typeof value === 'object') {
      try { localStorage.setItem(key, JSON.stringify(value)) }
      catch { warning.textContent = '本机存档写入失败，请检查浏览器存储空间' }
    }
  })
  // Some embedded browsers report the device pixel dimensions inside srcdoc.
  // Constrain fixed overlays to the host's actual CSS viewport in that case.
  const bounds = () => send({type:'diary-bounds',w:frame.clientWidth,h:frame.clientHeight})
  new ResizeObserver(bounds).observe(frame)
  const adapt = `<script>
    let bounds
    function syncBounds(){
      if(!bounds)return
      const {w,h}=bounds
      const root=document.documentElement
      const mismatch=Math.abs(innerWidth-w)>2 || Math.abs(innerHeight-h)>2
      root.style.width=mismatch?w+'px':''
      root.style.height=mismatch?h+'px':''
      root.style.transform=mismatch?'translateZ(0)':''
      if(mismatch){
        root.style.setProperty('--app-h',h+'px')
        root.classList.toggle('short-screen',h<760)
      }
    }
    addEventListener('message',e=>{
      if(e.source!==parent||e.data?.type!=='diary-bounds')return
      bounds=e.data
      syncBounds()
    })
    addEventListener('resize',()=>requestAnimationFrame(syncBounds))
  </script>`
  frame.srcdoc = html.replace('</body>', adapt+'</body>').replace(/\.\/assets\/[-\w.]+/g, path => art[path.slice(2)] ?? path)
})().catch(error => {
  console.error(error)
  document.querySelector('iframe').remove()
  document.querySelector('#loading').innerHTML='资源加载失败，<a href="./">重新打开日记</a>'
})
