// Original analysis of equal-inset nested corner geometry. All lengths in design units.
import {cornerSegments,cubicDifferentials,capsuleInset} from "./continuous-corner.mjs";
export function bezierPoint(points,t){
 const u=1-t;return [0,1].map(i=>u**3*points[0][i]+3*u*u*t*points[1][i]+3*u*t*t*points[2][i]+t**3*points[3][i]);
}
export function smoothCornerFrame(extent,segment,t){
 if(!(extent>0)||![0,1].includes(segment)||!(t>=0&&t<=1))throw new RangeError("Invalid sample");
 const pts=cornerSegments()[segment], p=bezierPoint(pts,t).map(x=>x*extent), diff=cubicDifferentials(pts,t),speed=Math.hypot(...diff.velocity);
 return {p, normal:[-diff.velocity[1]/speed,diff.velocity[0]/speed],curvature:diff.curvature/extent};
}
export function sampleCorner(extent,inset,steps=120){
 if(!(extent>0&&inset>=0&&inset<extent)||!Number.isInteger(steps)||steps<10)throw new RangeError("Require 0 <= inset < extent and at least 10 samples");
 const samples=[];
 for(let seg=0;seg<2;seg++)for(let i=seg===0?0:1;i<=steps;i++){
  const t=i/steps, f=smoothCornerFrame(extent,seg,t),inner=smoothCornerFrame(extent-inset,seg,t).p.map(x=>x+inset),offset=f.p.map((x,k)=>x+inset*f.normal[k]);
  const residual=Math.hypot(inner[0]-offset[0],inner[1]-offset[1]);
  const projected=(inner[0]-f.p[0])*f.normal[0]+(inner[1]-f.p[1])*f.normal[1];
  samples.push({segment:seg,t,outer:f.p,normal:f.normal,curvature:f.curvature,naive:inner,normalOffset:offset,residual,projectedGap:projected,regularity:1-inset*f.curvature});
 }
 return {extent,inset,samples,maxResidual:Math.max(...samples.map(s=>s.residual)),minProjectedGap:Math.min(...samples.map(s=>s.projectedGap)),maxProjectedGap:Math.max(...samples.map(s=>s.projectedGap)),minRegularity:Math.min(...samples.map(s=>s.regularity)),note:"Corresponding parameter samples, not nearest-boundary distances; regularity is sampled local derivative, not proof of globally valid offset."};
}
export function capsuleLayout({width,height,inkWidth,inkTop,inkBottom,gap,iconWidth=0,iconLabelGap=0}){
 if(![width,height,inkWidth,inkTop,inkBottom,gap,iconWidth,iconLabelGap].every(Number.isFinite)||height<=0||width<height||inkWidth<0||iconWidth<0||iconLabelGap<0||inkTop>inkBottom)throw new RangeError("Invalid geometry");
 const center=height/2;
 const edgeInset=capsuleInset(height,inkTop,inkBottom,gap);
 const start=Math.max(edgeInset,iconWidth>0?center+iconWidth/2+iconLabelGap:edgeInset);
 const end=width-edgeInset, available=end-start;
 return {start,end,available,requiredWidth:start+inkWidth+edgeInset,fits:available>=inkWidth,edgeInset,iconCenter:iconWidth>0?center:null,iconHorizontalFits:iconWidth<=height,note:"Horizontal rectangular ink envelope and icon-width model only; actual glyph shape, icon height, hit area and optical mass still need verification."};
}
