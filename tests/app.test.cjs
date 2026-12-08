const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
function boot(saved=null,centuries=null){
  const elements=new Map();
  const element=()=>({textContent:'',hidden:false,value:'all',children:[],dataset:{},classList:{add(){}},append(child){this.children.push(child)},set innerHTML(value){this.children=[]}});
  const storage=new Map(saved?[['doomsday-v1',saved]]:[]);
  if(centuries!==null)storage.set('doomsday-centuries',centuries);
  const context=vm.createContext({document:{getElementById(id){if(!elements.has(id))elements.set(id,element());return elements.get(id)},createElement:element,addEventListener(){}},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},navigator:{},location:{protocol:'http:'},setInterval:()=>1,clearInterval(){},confirm:()=>true});
  vm.runInContext(fs.readFileSync('app.js','utf8'),context);
  return {run:code=>vm.runInContext(code,context),storage,elements};
}
test('Doomsday anchors and offsets agree with calendar for every supported date',()=>{
  const app=boot();
  app.run(`for(let y=1600;y<=2499;y++)for(let m=0;m<12;m++){
    selectedCenturies=[Math.floor(y/100)*100];
    const values=[(y%100+.1)/100,(m+.1)/12,0];let index=0;
    Math.random=()=>values[index++];question();
    const last=new Date(Date.UTC(y,m+1,0)).getUTCDate();
    for(let d=1;d<=last;d++){
      const calculated=((current.dd+d-current.a)%7+7)%7;
      if(calculated!==new Date(Date.UTC(y,m,d)).getUTCDay())throw Error(y+'-'+m+'-'+d);
    }
  }`);
});
test('answers persist, duplicate answers are ignored, and daily streak advances once',()=>{
  const app=boot();app.run('answer(current.answer);answer(current.answer)');
  assert.equal(app.run('s.total'),1);assert.equal(app.run('s.dailyStreak'),1);
  const reload=boot(app.storage.get('doomsday-v1'));
  assert.equal(reload.run('s.correct'),1);
  reload.run('answer(current.answer)');assert.equal(reload.run('s.dailyStreak'),1);
  reload.run('s.lastDay=today()-1;question();answer(current.answer)');assert.equal(reload.run('s.dailyStreak'),2);
  reload.run('s.lastDay=today()-3;question();answer((current.answer+1)%7)');
  assert.equal(reload.run('s.dailyStreak'),1);assert.equal(reload.run('s.streak'),0);
});
test('legacy progress migrates and malformed storage does not crash',()=>{
  for(const saved of ['{','null','{"months":[]}','{"total":2}'])assert.equal(boot(saved).run('s.total'),0);
  const legacy={total:3,correct:2,streak:1,best:2,months:Array.from({length:12},()=>[0,0]),timedBest:1};
  const app=boot(JSON.stringify(legacy));assert.equal(app.run('s.total'),3);assert.equal(app.run('s.dailyStreak'),0);
});
test('storage failure stays visible after stats refresh',()=>{
  const app=boot();app.run('localStorage.setItem=()=>{throw Error("blocked")};answer(current.answer)');
  assert.match(app.elements.get('storage').textContent,/Storage unavailable/);
});
test('expired timed question does not count an answer',()=>{
  const app=boot();app.run('deadline=Date.now()-1;answer(current.answer)');assert.equal(app.run('s.total'),0);assert.equal(app.run('deadline'),0);
});

test('century settings default, validate, persist and restrict questions in every mode',()=>{
  const app=boot();assert.equal(app.run('JSON.stringify(selectedCenturies)'), '[1900,2000]');
  assert.equal(app.run('setCenturies([])'),false);
  assert.equal(app.run('setCenturies([1500])'),false);
  app.run('setCenturies([2300,1600,2300])');
  assert.equal(app.storage.get('doomsday-centuries'),'[1600,2300]');
  const reload=boot(null,app.storage.get('doomsday-centuries'));
  reload.run(`for(const mode of ['all','winter','adaptive','timed']){
    $('mode').value=mode;
    for(let i=0;i<200;i++){question();if(!((current.y>=1600&&current.y<=1699)||(current.y>=2300&&current.y<=2399)))throw Error('Outside chosen centuries')}
  }`);
  for(const invalid of ['[]','null','[1500]','[1900,"2000"]','bad'])assert.equal(boot(null,invalid).run('JSON.stringify(selectedCenturies)'),'[1900,2000]');
});
test('century anchors repeat over 400 years',()=>{
  const app=boot();assert.equal(app.run('[1600,1700,1800,1900,2000,2100,2200,2300,2400].map(centuryAnchor).join()'),'2,0,5,3,2,0,5,3,2');
});

test('milestones celebrate five answers and clear on the next question',()=>{
  const app=boot();
  app.run('for(let i=0;i<5;i++){question();answer(current.answer)}');
  assert.match(app.elements.get('result').textContent,/5 in a row/);
  assert.match(app.elements.get('question-card').className,/milestone/);
  app.run('question()');
  assert.equal(app.elements.get('question-card').className,'');
  assert.equal(app.elements.get('explanation').hidden,true);
  assert.equal(app.elements.get('date-day').textContent,app.run('current.d'));
  app.run('answer((current.answer+1)%7)');
  assert.equal(app.elements.get('question-card').className,'answer-failure');
  assert.equal(app.run('s.streak'),0);
});
test('beating an existing personal best gets distinct feedback',()=>{
  const app=boot();app.run('s.best=2;s.streak=2;answer(current.answer)');
  assert.match(app.elements.get('result').textContent,/Personal best/);
});
