const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const usage=fs.readFileSync('usage.js','utf8');
const stage=fs.readFileSync('chronicles_the_seventh_sunrise/stage.js','utf8');
const world=()=>{
 const calls=[],events=[],pages=['port','marsh','salt','foundry','abyss','radio','sun'];
 const w={document:{currentScript:null,querySelector:()=>null,addEventListener(){}},addEventListener(){},clearTimeout(){},setTimeout(){},Date};
 w.window=w;vm.runInNewContext(usage,w);
 class Texture{
   constructor(image){this.source={data:image}}
   get image(){return this.source.data}
   set image(value){this.source.data=value}
   clone(){const out=new Texture();out.source=this.source;return out}
   dispose(){this.disposed=true}
 }
 Object.assign(w,{pages,dirty:false,plates:{port:new Texture('port')},districtCache:[],navigator:{},toast:m=>events.push(m),
    T:{TextureLoader:class{},TextureSource:class{constructor(data){this.data=data}}},
    stationAsset:async(_,name)=>{calls.push(name);if(w.error)throw Error('missing');return new Texture(name)}});
 vm.runInNewContext(stage.slice(stage.indexOf('const districtStreaming='),stage.indexOf('async function preload()'))+';window.stream=districtStreaming;',w);
 return {w,calls,events};
};
const settle=()=>new Promise(resolve=>setImmediate(resolve));
test('boot, prep, switch, repeated visits and bounded cache',async()=>{
 const {w,calls}=world(),s=w.stream;
 assert.equal(s.initial.length,3);s.enter(0);assert.equal(calls.length,0);
 s.prepare(1);s.enter(1);assert.equal(w.plates.marsh.image,'port');
 const clone=w.plates.marsh.clone();await settle();
 assert.deepEqual(calls,['marsh.webp']);assert.equal(clone.image,'marsh.webp');assert.equal(w.plates.port.image,'port');
 s.enter(2);await settle();s.enter(1);await settle();assert.equal(calls.length,2);
 s.enter(3);await settle();assert.equal(w.plates.salt,undefined);assert.ok(w.plates.marsh);
 assert.equal(w.SQUsage.report().summary.memoryHits,1);
});
test('data saver skips prefetch, failed map keeps fallback and retries',async()=>{
 const {w,calls,events}=world(),s=w.stream;w.navigator.connection={saveData:true};
 s.prepare(2);await settle();assert.equal(calls.length,0);
 w.error=true;s.enter(2);await settle();assert.equal(events.length,1);assert.equal(w.plates.salt.image,'port');
 w.error=false;s.enter(2);await settle();assert.equal(w.plates.salt.image,'salt.webp');
});
test('game client never logs save content, slot, query string or password',async()=>{
 const {w}=world();
 Object.assign(w,{AbortSignal,fetch:async()=>({ok:true,status:200,json:async()=>({revision:2})})});
 vm.runInNewContext(fs.readFileSync('chronicles_the_seventh_sunrise/shanque-cloud.js','utf8'),w);
 const client=w.ShanqueCloud.createGameClient('/private');
 await client.auth.login('private','private');
 await client.cloud.save({message:'private'},1,'private');
 const data=w.SQUsage.report();assert.equal(data.summary.calls,2);assert.ok(!JSON.stringify(data).includes('private'));
});
test('domestic RPC successes and failures are counted, never saved as payloads',async()=>{
 const {w}=world();
 w.URL=URL;w.location={origin:'https://example.org'};
 w.cloudbase={init:()=>({auth:()=>({}),rdb:()=>({rpc:async(_,a)=>a.op==='load'?{data:{revision:2}}:{error:{status:409}}})})};
 vm.runInNewContext(fs.readFileSync('workshop.js','utf8'),w);
 const app=w.ShanQueWorkshop.create({game:'private',home:w.location.origin,env:'test'});
 const api=app.servicesFor('private').cloud;
 await api.load('private');await assert.rejects(api.save({password:'private'},2));
 const r=w.SQUsage.report();assert.equal(r.summary.calls,2);assert.equal(r.summary.failed,1);
 assert.equal(r.summary.rpcFiveMinuteWindows,1);assert.ok(!JSON.stringify(r).includes('private'));
});
