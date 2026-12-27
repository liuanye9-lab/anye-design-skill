import {test} from "node:test";
import assert from "node:assert/strict";
import {sampleCorner,capsuleLayout} from "../scripts/lib/contour-offset.mjs";
const close=(a,b,tol=1e-9)=>assert.ok(Math.abs(a-b)<tol,`${a} != ${b}`);
test("independent extent reduction is not a constant normal offset",()=>{
 const r=sampleCorner(40,10);
 close(r.samples[0].residual,0);close(r.samples.at(-1).residual,0);
 const mid=r.samples.find(s=>s.segment===0&&s.t===1);
 close(mid.normal[0],Math.SQRT1_2);close(mid.normal[1],Math.SQRT1_2);
 close(mid.projectedGap,2*.78*10*Math.SQRT1_2);
 assert.ok(r.maxResidual>1&&r.minRegularity>0);
 for(const s of r.samples)close(Math.hypot(s.normalOffset[0]-s.outer[0],s.normalOffset[1]-s.outer[1]),10);
});
test("offset regularity depends on curvature and inset, not just smaller extent",()=>{
 const small=sampleCorner(40,5),large=sampleCorner(40,39);
 assert.ok(small.minRegularity>0);assert.ok(large.minRegularity<0);
 assert.throws(()=>sampleCorner(40,40),RangeError)
});
test("icon + curved-edge clearance are joint constraints, handle inability to fit",()=>{
 const p={width:160,height:40,inkWidth:70,inkTop:-12,inkBottom:12,gap:16};
 const a=capsuleLayout(p),b=capsuleLayout({...p,iconWidth:20,iconLabelGap:8}),c=capsuleLayout({...p,width:100,iconWidth:20,iconLabelGap:8});
 close(a.start,20);close(b.start,38);close(b.available,102);assert.equal(b.iconCenter,20);
 assert.equal(a.fits,true);assert.equal(b.fits,true);assert.equal(c.fits,false);close(c.requiredWidth,128);
});
