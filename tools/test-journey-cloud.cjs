const {test}=require('node:test'), assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const key='sunrail.school.v1';
const boot=(current,storage=new Map(),load=async()=>({revision:3,data:null}),save=async()=>({revision:4}))=>{
 const events={}, nodes={}, timers=new Map();
 const element=()=>({addEventListener(){},querySelectorAll:()=>[],querySelector:s=>nodes[s]??=element()});
 const w={location:{protocol:'https:',pathname:'/'},document:{body:{append(){}},createElement:element,querySelector:()=>null,addEventListener(){}},
 addEventListener:(event,fn)=>events[event]=fn,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
 setTimeout(fn,ms){timers.set(fn,ms);return fn},clearTimeout(fn){timers.delete(fn)},workshop:{domestic:true,current,servicesFor:()=>({cloud:{load,save}})}};
 w.window=w;
 vm.runInNewContext(fs.readFileSync('workshop.js','utf8')+'\n'+fs.readFileSync('chronicles_the_seventh_sunrise/journey-account.js','utf8')+';window.game=JourneyAccount',w);
 return {g:w.game,timers,storage,events,nodes};
};
test('timeout cannot replace local progress with a late session',async()=>{
 let complete,calls=0;
 const {g,timers,storage}=boot(()=>new Promise(r=>complete=r),new Map(),async()=>{calls++});
 await new Promise(r=>setImmediate(r));
 for(const [fn,ms] of timers)if(ms===5500)fn();
 await g.ready;g.write(key,'1');complete({id:'a'});await new Promise(r=>setImmediate(r));
 assert.equal(g.logged(),false);assert.equal(g.read(key),'1');assert.equal(calls,0);
});
test('guest makes no cloud save and starts during outage',async()=>{
 const {g,storage}=boot(async()=>{throw Error('res_stopped')});await g.ready;g.write(key,'2');
 assert.equal(storage.get(key),'2');assert.equal(g.online(),false);
});
test('pending changes survive reload and do not enter another account',async()=>{
 const storage=new Map();
 let session=boot(async()=>({id:'a'}),storage,undefined,async()=>{throw Error('offline')});
 await session.g.ready;session.g.write(key,'3');session.events.pagehide();await new Promise(r=>setImmediate(r));
 assert.equal(storage.size,1);assert.ok(session.g.summary().includes('未同步'));
 const second=boot(async()=>({id:'b'}),storage);await second.g.ready;assert.equal(second.g.read(key),null);
 const back=boot(async()=>({id:'a'}),storage);await back.g.ready;assert.equal(back.g.read(key),'3');
 back.events.pagehide();await new Promise(r=>setImmediate(r));assert.equal(storage.size,0);
});
test('changed remote revision keeps old draft separate',async()=>{
 const storage=new Map(),a=boot(async()=>({id:'a'}),storage);await a.g.ready;a.g.write(key,'4');
 const b=boot(async()=>({id:'a'}),storage,async()=>({revision:5,data:{version:1,slots:{[key]:'8'}}}));
 await b.g.ready;assert.equal(b.g.read(key),'8');assert.ok([...storage.keys()][0].includes('backup:'));assert.match(b.g.summary(),/备份/);
});