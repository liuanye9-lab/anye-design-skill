import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {dirname,join} from "node:path";
import {Script,runInNewContext} from "node:vm";
import assert from "node:assert/strict";
const dir=dirname(fileURLToPath(import.meta.url));
const html=readFileSync(join(dir,"../../../kits/craft-studies/visual-hierarchy.html"),"utf8");
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
assert.equal(scripts.length,1);
const script=scripts[0][1];new Script(script,{filename:"visual-hierarchy.inline.js"});
const model=script.match(/\/\/ BEGIN MODEL\n([\s\S]+?)\n\/\/ END MODEL/)?.[1];assert.ok(model);
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
const refs=new Set([...script.matchAll(/\$\("([^"]+)"\)/g)].map(m=>m[1]));for(const id of refs)assert.ok(ids.includes(id),id);
assert.ok(!/<script[^>]+src=|<link[^>]+rel=["']stylesheet/i.test(html));
const sourceTest=model+`
const seeds=40, checks=[];
for(let seed=1;seed<=seeds;seed++){
 let state=seed;
 const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
 const trials=makeTrials(rand);
 checks.push(trials);
}
({metrics,tasks,variants,checks,summaries:summarize([{condition:"matched",correct:true,elapsedMs:300},{condition:"matched",correct:true,elapsedMs:500},{condition:"matched",correct:false,elapsedMs:100}])})
`;
const data=JSON.parse(JSON.stringify(runInNewContext(sourceTest)));
assert.deepEqual(data.variants.map(v=>v.highlight),[null,"pending","duration"]);
for(const trials of data.checks){
 assert.equal(trials.length,12);
 assert.equal(new Set(trials.map(t=>[t.taskId,t.rep,t.condition].join("/"))).size,12);
 for(const t of trials){
  assert.deepEqual([...t.order].sort(),data.metrics.map(m=>m.id).sort());
  assert.equal(t.order[t.targetIndex],t.taskId);
  const task=data.tasks.find(v=>v.id===t.taskId);
  assert.equal(t.highlight,t.condition==="matched"?t.taskId:t.condition==="conflict"?task.other:null)
 }
 const blocks=[];
 for(const task of data.tasks)for(let rep=0;rep<2;rep++){
  const block=trials.filter(t=>t.taskId===task.id&&t.rep===rep);
  assert.equal(block.length,3);assert.equal(new Set(block.map(t=>t.order.join("/"))).size,1);
  assert.deepEqual(block.map(t=>t.condition).sort(),["conflict","matched","neutral"]);
  blocks.push(block[0].targetIndex)
 }
 assert.deepEqual(blocks.sort(),[0,1,2,3])
}
assert.equal(data.summaries.find(t=>t.condition==="matched").medianCorrectMs,400);
assert.equal(data.summaries.find(t=>t.condition==="neutral").medianCorrectMs,null);
const palette=Object.fromEntries([...html.matchAll(/--([\w-]+):\s*(#(?:[0-9a-f]{6}|[0-9a-f]{3}))(?=[;}])/gi)].map(m=>[m[1],m[2]]));
function luminance(hex){let h=hex.slice(1);if(h.length===3)h=h.split("").map(x=>x+x).join("");const a=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255).map(c=>c<=0.04045?c/12.92:((c+.055)/1.055)**2.4);return a[0]*.2126+a[1]*.7152+a[2]*.0722}
const colorPairs=[["tile-ink","tile"],["tile-label","tile"],["focus-ink","focus"],["focus-label","focus"],["ink","background"],["muted","background"]];
const nominalContrast=colorPairs.map(([fg,bg])=>{const x=luminance(palette[fg]),y=luminance(palette[bg]);const ratio=(Math.max(x,y)+.05)/(Math.min(x,y)+.05);assert.ok(ratio>=4.5,fg+" / "+bg+" "+ratio);return{fg,bg,ratio:Number(ratio.toFixed(2))}});
const result={status:"pass",scope:"inline script syntax, control IDs, 40 seeded model simulations, selected declared color pair ratios; not a real DOM render, accessibility audit, or human observation",uniqueIds:ids.length,domRefs:refs.size,simulations:data.checks.length,trialsPerSession:12,balancedBlocks:4,positions:[0,1,2,3],nominalContrast};
mkdirSync(join(dir,"evidence"),{recursive:true});writeFileSync(join(dir,"evidence/static-results.json"),JSON.stringify(result,null,2)+"\n");console.log(JSON.stringify(result,null,2));
