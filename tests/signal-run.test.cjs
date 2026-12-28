const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {buildGames} = require('../dist/expectation-station/game-data.js');
const catalog = buildGames(require('../dist/expectation-station/data.json')).games;

function setup(index, crossing = false) {
  const frames = [], timers = [], link = {}, stamps = [];
  const element = () => ({classList: {add(){}, remove(){}, toggle(){}}, style: {setProperty(){}}});
  const cab = {isConnected: true, focus(){}, querySelector: element, querySelectorAll: () => [element(),element()]};
  const root = {isConnected: true, querySelector: () => cab};
  const context = {
    document: {hidden:false}, main: {querySelector: () => link}, stationSound: false,
    requestAnimationFrame: fn => frames.push(fn), setTimeout: fn => timers.push(fn),
    arcadeCatalog: () => catalog, escapeGame: text => text, earnStamp: id => stamps.push(id),
    railwayStops: catalog.map(()=>({sound(){}})), whistle(){}, stationBell(){}, boardClack(){}, hiss(){}
  };
  vm.createContext(context);
  for (const file of ['railway-games','signal-run']) {
    vm.runInContext(fs.readFileSync('dist/expectation-station/'+file+'.js','utf8'),context);
  }
  const Run = vm.runInContext('SignalRun',context);
  const run = new Run(root,catalog[index],index);
  if (crossing) {
    Object.assign(run,{crossing:true,round:0,routes:[3]});
    run.openRun();
  } else run.start();
  let now = 0;
  function tick() {
    assert.equal(frames.length,1);
    frames.shift()(now+=20);
  }
  function until(check) {
    for (let i=0;i<600 && !check();i++) tick();
    assert.ok(check());
  }
  return {run,frames,timers,link,cab,stamps,tick,until};
}

for (const index of [3,8]) {
  test('expectations follow both runs starting at stop '+(index+1),()=>{
    const {run,link,frames,timers,stamps,until} = setup(index);
    assert.equal(link.href,'#stop/'+(index+1));
    assert.equal(frames.length,0);
    for (const gate of run.gates) {
      run.drive(true);
      until(()=>run.cued && !run.clear);
      run.drive(false);
      until(()=>run.clear);
      assert.equal(frames.length,0);
    }
    run.drive(true);
    until(()=>run.done);
    assert.equal(stamps.length,1);
    assert.equal(frames.length,0);
    timers.shift()();
    assert.equal(link.href,index===3?'#stop/9':'#stop/4');
    assert.equal(frames.length,0);
  });
}

test('rapid input, missed stops, restart and exit leave no extra frames',()=>{
  const {run,frames,tick,cab,until,link} = setup(3,true);
  assert.equal(link.href,undefined);
  run.drive(true);
  run.drive(false);
  run.drive(true);
  tick();
  until(()=>!run.power);
  assert.equal(frames.length,0);
  run.drive(true);
  tick();
  tick();
  assert.ok(run.speed>0);
  cab.isConnected=false;
  tick();
  assert.equal(frames.length,0);
});
