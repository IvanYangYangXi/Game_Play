// Reuse the workshop's account UI, profile namespace and persisted session.
const home=new URL('/Game_Play/',location.origin)
async function include(name){
  const tag=document.createElement('script')
  // Use the workshop's profile endpoint. Diary progress stays in its own local slot.
  tag.src=new URL(name,home).href
  await new Promise((resolve,reject)=>{
    tag.onload=resolve
    tag.onerror=reject
    document.head.append(tag)
  })
}
async function mount(){
  const nav=document.createElement('nav')
  nav.id='workshopNav'
  nav.innerHTML='<a href="/Game_Play/">山雀游戏工坊</a><a href="/Game_Play/#account">登录</a>'
  document.body.append(nav)
  const response=await fetch(home)
  if(!response.ok)return
  const doc=new DOMParser().parseFromString(await response.text(),'text/html')
  const dialog=doc.querySelector('dialog#account')
  const buttons=doc.querySelector('header nav')
  const status=doc.querySelector('#network')
  if(!dialog||!buttons||!status)return
  await include('chronicles_the_seventh_sunrise/shanque-cloud.js?v=28')
  await include('workshop.js?v=28')
  await include('setup.js?v=22')
  if(!window.workshop)return
  document.body.append(dialog)
  nav.lastElementChild.replaceWith(buttons,status)
  try{await include('account.js?v=27')}
  catch(e){nav.innerHTML='<a href="/Game_Play/#account">工坊登录</a>';throw e}
}
mount().catch(()=>console.warn('工坊登录暂不可用'))
