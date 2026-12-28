// Analytic normalized 1-D motion; units are normalized position and seconds.
// A critically damped spring, and explicitly different retarget policies.
export function critical(x0,v0,target,omega,t){
 if(!(omega>0)||!(t>=0))throw RangeError("omega > 0, t >= 0 required");
 const d=x0-target,b=v0+omega*d,e=Math.exp(-omega*t);
 return {x:target+(d+b*t)*e,v:(v0-omega*b*t)*e};
}
export function ease(x0,target,duration,t){
 if(!(duration>0)||!(t>=0))throw RangeError("duration > 0, t >= 0 required");
 const u=Math.min(1,t/duration),f=u*u*(3-2*u);
 return {x:x0+(target-x0)*f,v:(target-x0)*6*u*(1-u)/duration};
}
export const demo={omega:12,change:.25,duration:1.15,target:.22,easeTime:.65};
export function sample(mode,t,c=demo){
 if(!["carry","reset","snap"].includes(mode))throw Error("unknown policy");
 if(t<0)throw RangeError("t >= 0 required");
 if(t<c.change)return {...critical(0,0,1,c.omega,t),target:1};
 const at=critical(0,0,1,c.omega,c.change),dt=t-c.change;
 const p=mode==="carry"?critical(at.x,at.v,c.target,c.omega,dt):mode==="reset"?ease(at.x,c.target,c.easeTime,dt):ease(1,c.target,c.easeTime,dt);
 return {...p,target:c.target};
}
export function interruption(c=demo){
 const before=critical(0,0,1,c.omega,c.change);
 return Object.fromEntries(["carry","reset","snap"].map(mode=>{const after=sample(mode,c.change,c);return [mode,{before,after,positionJump:after.x-before.x,velocityJump:after.v-before.v}]}));
}
// Represent the two one-sided event values explicitly. Sampling a floating-point
// grid and connecting across a discontinuity can invent a false motion path.
export function curveSegments(mode,c=demo,steps=230){
 if(!Number.isInteger(steps)||steps<2||!(c.change>0&&c.change<c.duration))throw RangeError("valid steps and interior event required");
 const leftCount=Math.max(1,Math.round(steps*c.change/c.duration)),rightCount=Math.max(1,steps-leftCount);
 const left=Array.from({length:leftCount+1},(_,i)=>{const t=i===leftCount?c.change:c.change*i/leftCount;return {t,x:critical(0,0,1,c.omega,t).x}});
 const right=Array.from({length:rightCount+1},(_,i)=>{const t=i===rightCount?c.duration:c.change+(c.duration-c.change)*i/rightCount;return {t,x:sample(mode,t,c).x}});
 return [left,right];
}
// Stable data identity: ID stays with its real value and label, not with row position.
export const data=[{id:"north",label:"北岸",a:64,b:76},{id:"east",label:"东桥",a:42,b:86},{id:"south",label:"南桥",a:25,b:44}];
export function rankFrame(progress,staged=false,items=data){
 const u=Math.max(0,Math.min(progress,1)),old=[...items].sort((a,b)=>b.a-a.a),next=[...items].sort((a,b)=>b.b-a.b);
 const orderT=staged?Math.min(1,u*2):u,valueT=staged?Math.max(0,u*2-1):u;
 return items.map(d=>({id:d.id,label:d.label,row:old.findIndex(x=>x.id===d.id)+(next.findIndex(x=>x.id===d.id)-old.findIndex(x=>x.id===d.id))*orderT,value:d.a+(d.b-d.a)*valueT}));
}
