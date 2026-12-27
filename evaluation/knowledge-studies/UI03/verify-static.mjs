import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {dirname,join,resolve} from "node:path";
import {Script,runInNewContext} from "node:vm";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import assert from "node:assert/strict";
const dir=dirname(fileURLToPath(import.meta.url)),root=resolve(dir,"../../..");
const html=readFileSync(join(root,"kits/craft-studies/typography-optics.html"),"utf8"),data=JSON.parse(readFileSync(join(dir,"evidence/font-metrics.json"),"utf8")),css=readFileSync(join(root,"kits/fonts/fonts.css"),"utf8");
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];assert.equal(scripts.length,1);const script=scripts[0][1];new Script(script,{filename:"typography-optics.inline.js"});
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);const refs=new Set([...script.matchAll(/\$\("([^"]+)"\)/g)].map(m=>m[1]));for(const id of refs)assert.ok(ids.includes(id),id);
assert.ok(!/<script[^>]+src=|<link[^>]+rel=["']stylesheet/i.test(html));
const ds=script.match(/\/\/ BEGIN DATA\n([\s\S]+?)\n\/\/ END DATA/)?.[1];assert.ok(ds);
const embedded=JSON.parse(JSON.stringify(runInNewContext(ds+"\n({measuredFonts,measuredAdvances})")));
assert.equal(embedded.measuredFonts.length,data.fontCount);assert.equal(data.fontCount,7);
for(const row of embedded.measuredFonts){const f=data.fonts.find(x=>x.family===row.family);assert.ok(f);assert.equal(row.x,f.metrics.xHeight.em);assert.equal(row.cap,f.metrics.capHeight.em);assert.equal(row.han,f.glyphs["中"]?.heightEm??null)}
const target=data.fonts.find(f=>f.family==="Inter Variable"),fallback=data.fonts.find(f=>f.family==="Arial"),verdana=data.fonts.find(f=>f.family==="Verdana"),times=data.fonts.find(f=>f.family==="Times New Roman");
const interPath=join(root,"kits/fonts/InterVariable.woff2"),bytes=readFileSync(interPath),hash=createHash("sha256").update(bytes).digest("hex");
assert.equal(hash,target.sha256);
const gitBlob=createHash("sha1").update(Buffer.from("blob "+bytes.length+"\0")).update(bytes).digest("hex");
const actual=JSON.parse(execFileSync(process.execPath,[join(dir,"font-metrics.mjs"),"--size","16",interPath],{encoding:"utf8"}));
assert.equal(actual.fonts.length,1);assert.equal(actual.fonts[0].family,target.family);assert.ok(Math.abs(actual.fonts[0].xHeightPx-target.metrics.xHeight.px/2)<.002);
assert.deepEqual(target.axes.map(a=>a.tag),["opsz","wght"]);
assert.ok(verdana.metrics.xHeight.px>times.metrics.xHeight.px);
for(const family of ["Microsoft YaHei","SimSun"]){const f=data.fonts.find(x=>x.family===family);assert.equal(f.glyphs["中"].advancePx,32);assert.ok(f.glyphs["中"].inkHeightPx<32)}
const eq=script.match(/\/\/ BEGIN GEOMETRY\n([\s\S]*?)\n\/\/ END GEOMETRY/)?.[1];assert.ok(eq);
const algebra=JSON.parse(JSON.stringify(runInNewContext(eq+`
const checks=[[90,35,7],[90,19,18],[90,20,-2],[72,1,30]].map(([center,a,d])=>({center,result:inkCenterFor(baselineFor(center,a,d),a,d)}));
checks
`)));
for(const v of algebra)assert.equal(v.result,v.center);
const match=data.matches.find(x=>x.fallback==="Arial");
for(const row of embedded.measuredAdvances){assert.equal(row.inter,target.glyphs[row.char].advanceEm);assert.equal(row.arial,fallback.glyphs[row.char].advanceEm);assert.ok(Math.abs(row.adjusted-row.arial*match.scalePercent/100)<1e-10)}
const block=css.match(/@font-face\s*\{[^}]*font-family:\s*"Inter Fallback"[^}]*\}/s)?.[0];assert.ok(block);
assert.ok(block.includes('src: local("Arial");'));assert.ok(!block.includes("Helvetica Neue")&&!block.includes("Segoe UI"));
const getPercent=key=>Number(block.match(new RegExp(key+":\\s*([\\d.]+)%"))?.[1]);
const size=getPercent("size-adjust"),ascent=getPercent("ascent-override"),descent=getPercent("descent-override");
assert.ok(Math.abs(size-match.scalePercent)<.1);assert.ok(Math.abs(ascent-match.ascentOverridePercent)<.1);assert.ok(Math.abs(descent-match.descentOverridePercent)<.1);
const oldDiff=Math.abs(fallback.metrics.xHeight.px*1.07-target.metrics.xHeight.px),candidateDiff=Math.abs(fallback.metrics.xHeight.px*size/100-target.metrics.xHeight.px);
assert.ok(candidateDiff<oldDiff);const oneDiff=Math.abs(fallback.glyphs["1"].advancePx*size/100-target.glyphs["1"].advancePx);assert.ok(oneDiff>1.0);
const result={status:"pass",scope:"actual font-file table evidence and deterministic geometry, lab data and JS syntax; no real canvas rendering or browser layout shift measurement",fontCount:data.fontCount,localFontSnapshotSizePx:data.sizePx,bundledFontSHA256:hash,bundledFontGitBlob:gitBlob,bundledFontHalfSizeXHeightPx:actual.fonts[0].xHeightPx,latinXHeightRelativeDifferencePercent:Number(((verdana.metrics.xHeight.px/times.metrics.xHeight.px-1)*100).toFixed(2)),xHeightErrorAt32Px:{legacy107Percent:Number(oldDiff.toFixed(3)),arialCandidate1053Percent:Number(candidateDiff.toFixed(3))},oneGlyphAdvanceResidualAt32Px:Number(oneDiff.toFixed(3)),algebraTests:algebra.length,staticIds:ids.length,domRefs:refs.size,paletteOrBrowserClaims:"not evaluated"};
mkdirSync(join(dir,"evidence"),{recursive:true});writeFileSync(join(dir,"evidence/static-results.json"),JSON.stringify(result,null,2)+"\n");console.log(JSON.stringify(result,null,2));
