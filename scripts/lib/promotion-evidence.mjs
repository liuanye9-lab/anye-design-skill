// Fictional concept brief: assertions are deliberately separate from evidence.
// An image can demonstrate represented appearance, not actual material or performance.
export const facts={
 form:{scope:"depiction",statement:"low cylindrical form",basis:"generated concept image"},
 texture:{scope:"depiction",statement:"fine vertical crown texture and orange index",basis:"generated concept image"},
 material:{scope:"intent",statement:"graphite anodized aluminium and matte ceramic are intended",basis:"fictional design brief"},
 operation:{scope:"intent",statement:"manual turn to define an interval, without starting from a screen",basis:"fictional design brief"},
 dimensions:{scope:"intent",statement:"82 mm diameter and 42 mm height are target dimensions",basis:"fictional design brief"},
 precision:{scope:"unverified",statement:"timing accuracy or mechanism performance",basis:null},
 focus:{scope:"unverified",statement:"improved concentration or productivity",basis:null}
};
export const narratives={
 material:{audience:"design-led buyer comparing desk objects",start:"form and texture",claimIds:["form","texture","material","dimensions","operation"],action:"details"},
 ritual:{audience:"person wanting an intentional transition to a work interval",start:"intended manual interaction",claimIds:["operation","form","texture","material","dimensions"],action:"details"}
};
export function checkClaim(id,{asProven=false}={}){const f=facts[id];return !!f&&f.scope!=="unverified"&&(!asProven||f.scope==="depiction")}
export function validateNarrative(route){const d=narratives[route];return !!d&&d.action==="details"&&d.claimIds.every(id=>checkClaim(id))}
