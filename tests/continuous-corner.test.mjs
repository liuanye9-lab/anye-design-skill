import { test } from "node:test";
import assert from "node:assert/strict";
import { cornerSegments, cubicDifferentials, continuousRoundedRectPath, capsuleRetreat, capsuleInset, capsuleCenters } from "../scripts/lib/continuous-corner.mjs";
const close=(a,b,eps=1e-10)=>assert.ok(Math.abs(a-b)<eps, a+" != "+b);
test("straight joins have zero curvature, internal join has matching tangent and signed curvature",()=>{
  for (const [m,s] of [[.22,.68],[.18,.62],[.28,.8]]) {
    const [a,b]=cornerSegments(m,s);
    const start=cubicDifferentials(a,0), end=cubicDifferentials(b,1);
    close(start.curvature,0);close(end.curvature,0);
    close(start.velocity[0],0);close(end.velocity[1],0);
    const left=cubicDifferentials(a,1),right=cubicDifferentials(b,0);
    for(let i=0;i<2;i++) close(left.velocity[i],right.velocity[i]);
    close(left.curvature,right.curvature);
    for(const seg of [a,b]) for(let t=0;t<=1;t+=.01) assert.ok(Number.isFinite(cubicDifferentials(seg,t).curvature));
  }
});
test("path clamps extent and preserves valid size / geometry",()=>{
  assert.equal(continuousRoundedRectPath(40,20,100),continuousRoundedRectPath(40,20,10));
  assert.equal(continuousRoundedRectPath(40,20,0),"M0 0H40V20H0Z");
  assert.ok(continuousRoundedRectPath(120,60,14).endsWith(" Z"));
  assert.throws(()=>continuousRoundedRectPath(0,10,4),RangeError);
  assert.throws(()=>cornerSegments(.45,.5),RangeError);
});
test("capsule compensation derives from ink bounds, not fixed padding",()=>{
  close(capsuleRetreat(40,0),0);
  close(capsuleRetreat(40,12),4);
  close(capsuleInset(40,-12,12,16),20);
  close(capsuleInset(40,-8,12,16),20);
  close(capsuleInset(48,-12,12,16),16+24-Math.sqrt(576-144));
  assert.deepEqual(capsuleCenters(160,40),[[20,20],[140,20]]);
  assert.throws(()=>capsuleRetreat(40,21),RangeError);
});
