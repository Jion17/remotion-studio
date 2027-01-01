// node --import tsx scripts/test-motion.cjs
const {motionAt,itemProgress}=require('../src/templates/motion');
const {profiles}=require('../src/templates/motion/profiles');
const assert=require('node:assert/strict');
const catalog=require('../../youtube-autopilot/src/skills.json');
const signatures=new Map();
assert.equal(motionAt(undefined,1,4,.5),undefined);
for(const [id,skill] of Object.entries(catalog)){
  const p=profiles.get(skill.style);
  assert.ok(p,skill.style);
  const signature=[];
  for(const frame of [0,2,4,6,8,11,15,20,26,30,42,62,97,145,300,601]){
    const t=frame/30;
    const state=motionAt(skill,t,21,Math.floor(t));
    assert.ok(state);
    assert.ok([state.lean,state.lift,state.hand].every(Number.isFinite));
    assert.doesNotMatch(state.visual.transform,/NaN|Infinity|undefined/);
    assert.deepEqual(motionAt(skill,t,21,Math.floor(t)),state);
    signature.push([state,itemProgress(skill,t,true)]);
  }
  assert.equal(itemProgress(skill,-.01,true),0);
  assert.ok(Math.abs(itemProgress(skill,1,false)-1)<1e-6);
  const key=JSON.stringify(signature);
  if(signatures.has(key))throw Error(id+' identical to '+signatures.get(key));
  signatures.set(key,id);
}
console.log(signatures.size,'distinct movement profiles tested');
