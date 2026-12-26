/**
 * Original symmetric G2 corner construction and circular capsule geometry.
 * Not Apple's proprietary path, and extent is not circular radius.
 */
export function cornerSegments(midpoint = 0.22, shoulder = 0.68) {
  if (!(midpoint > 0 && midpoint < 0.5 && shoulder > 2 * midpoint && shoulder < 1)) {
    throw new RangeError("Require 0 < midpoint < .5 and 2*midpoint < shoulder < 1");
  }
  const m = midpoint, s = shoulder;
  return [
    [[0, 1], [0, s], [0, 2*m], [m, m]],
    [[m, m], [2*m, 0], [s, 0], [1, 0]]
  ];
}
export function cubicDifferentials(points, t) {
  const [a,b,c,d] = points, u = 1-t;
  const v = [0,1].map(i => 3*(u*u*(b[i]-a[i]) + 2*u*t*(c[i]-b[i]) + t*t*(d[i]-c[i])));
  const a2 = [0,1].map(i => 6*(u*(c[i]-2*b[i]+a[i]) + t*(d[i]-2*c[i]+b[i])));
  const speed = Math.hypot(...v);
  if (!speed) throw new RangeError("Undefined curvature at stationary point");
  return { velocity: v, curvature: (v[0]*a2[1]-v[1]*a2[0]) / speed**3 };
}
export function continuousRoundedRectPath(width, height, extent, midpoint = 0.22, shoulder = 0.68) {
  if (![width,height,extent].every(Number.isFinite) || width <= 0 || height <= 0 || extent < 0) throw new RangeError("Invalid geometry");
  const w=width, h=height, e=Math.min(extent,w/2,h/2);
  if (!e) return "M0 0H"+w+"V"+h+"H0Z";
  const seg=cornerSegments(midpoint,shoulder), n=x=>Number(x.toFixed(5));
  const point = p=>p.map(n).join(" ");
  const transforms=[
    ([x,y])=>[w-y*e,x*e], ([x,y])=>[w-x*e,h-y*e],
    ([x,y])=>[y*e,h-x*e], ([x,y])=>[x*e,y*e]
  ];
  let path="M"+point([e,0]);
  for (const transform of transforms) {
    path+=" L"+point(transform(seg[0][0]));
    for (const s of seg) path+=" C"+s.slice(1).map(p=>point(transform(p))).join(" ");
  }
  return path+" Z";
}
/** inward retreat on a circular end relative to its extremal bounding edge. */
export function capsuleRetreat(height, verticalOffset) {
  if (!Number.isFinite(height) || height<=0 || !Number.isFinite(verticalOffset) || Math.abs(verticalOffset)>height/2) throw new RangeError("Offset must lie within the circular cap");
  const r=height/2;
  return r-Math.sqrt(Math.max(0,r*r-verticalOffset*verticalOffset));
}
/** Conservative clearance for a rectangular ink envelope. Real glyphs need optical review. */
export function capsuleInset(height, inkTopOffset, inkBottomOffset, desiredGap) {
  if (!Number.isFinite(desiredGap) || desiredGap<0 || inkTopOffset>inkBottomOffset) throw new RangeError("Invalid ink envelope");
  return desiredGap+Math.max(capsuleRetreat(height,inkTopOffset),capsuleRetreat(height,inkBottomOffset));
}
export function capsuleCenters(width,height) {
  if (![width,height].every(Number.isFinite) || height<=0 || width<height) throw new RangeError("Horizontal capsule needs width >= height > 0");
  return [[height/2,height/2],[width-height/2,height/2]];
}
