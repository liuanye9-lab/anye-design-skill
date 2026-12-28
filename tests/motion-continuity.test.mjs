import test from "node:test";
import assert from "node:assert/strict";
import {critical,ease,demo,sample,interruption,curveSegments,rankFrame} from "../scripts/lib/motion-continuity.mjs";
test("critical damping preserves position and arbitrary signed initial velocity",()=>{
 for(const v of [-2,0,1.5]){const p=critical(.4,v,.8,12,0);assert.ok(Math.abs(p.x-.4)<1e-12);assert.ok(Math.abs(p.v-v)<1e-12);const next=critical(.4,v,.8,12,1e-6);assert.ok(Math.abs((next.x-p.x)/1e-6-v)<1e-4);assert.ok(Math.abs(critical(.4,v,.8,12,2).x-.8)<1e-8)}
 assert.deepEqual(ease(.5,.2,.5,.5),{x:.2,v:-0});
});
test("retargeting distinguishes position and velocity discontinuities",()=>{
 const r=interruption();assert.ok(Math.abs(r.carry.positionJump)<1e-12&&Math.abs(r.carry.velocityJump)<1e-12);assert.ok(Math.abs(r.reset.positionJump)<1e-12);assert.ok(r.reset.velocityJump< -1);assert.ok(r.snap.positionJump>.1);assert.ok(sample("carry",demo.change+.01).x>r.carry.after.x);for(const mode of ["carry","reset","snap"])assert.ok(Math.abs(sample(mode,demo.duration).x-demo.target)<.001);
});
test("rank animation preserves stable IDs and value endpoints in either choreography",()=>{
 for(const staged of [false,true]){const start=rankFrame(0,staged),end=rankFrame(1,staged);assert.deepEqual(start.map(d=>d.id),end.map(d=>d.id));assert.deepEqual(start.map(d=>[d.id,d.value,d.row]),[["north",64,0],["east",42,1],["south",25,2]]);assert.deepEqual(end.map(d=>[d.id,d.value,d.row]),[["north",76,1],["east",86,0],["south",44,2]]);assert.equal(new Set(rankFrame(.5,staged).map(d=>d.id)).size,3)}const mid=rankFrame(.5,true);assert.equal(mid.find(d=>d.id==="east").row,0);assert.equal(mid.find(d=>d.id==="east").value,42);
});

test("plot represents both one-sided event values without interpolating a false bridge",()=>{
 for(const steps of [17,230,231])for(const mode of ["carry","reset","snap"]){const [before,after]=curveSegments(mode,demo,steps);const l=before.at(-1),r=after[0];assert.equal(l.t,demo.change);assert.equal(r.t,demo.change);assert.equal(l.x,interruption()[mode].before.x);assert.equal(r.x,interruption()[mode].after.x);assert.equal(after.at(-1).t,demo.duration);assert.equal(before[0].t,0);assert.ok(before.slice(1).every((p,i)=>p.t>before[i].t));assert.ok(after.slice(1).every((p,i)=>p.t>after[i].t));if(mode==="snap")assert.ok(r.x-l.x>.1);else assert.equal(r.x,l.x)}
});
