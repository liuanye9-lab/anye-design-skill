import assert from 'node:assert/strict';
import {getSvgPath} from 'figma-squircle';
import {writeFileSync,readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const base=new URL('./',import.meta.url);
const pkg=JSON.parse(readFileSync(new URL('node_modules/figma-squircle/package.json',base),'utf8'));
assert.equal(pkg.version,'1.1.0');assert.equal(pkg.license,'MIT');
const w=120,h=56;
const cases=[['round-12',12,0,false],['smooth-12',12,.6,false],['round-28',28,0,false],['smooth-28-default',28,.6,false],['smooth-28-preserved',28,.6,true],['smooth-22-default',22,.6,false],['smooth-22-preserved',22,.6,true]];
const samples=cases.map(([name,radius,smoothing,preserveSmoothing])=>{
  const d=getSvgPath({width:w,height:h,cornerRadius:radius,cornerSmoothing:smoothing,preserveSmoothing});
  const first=d.match(/ c ([^a]+) a /)?.[1].trim().split(/\s+/).map(Number);
  assert.equal(first.length,6);assert.ok(first.every(Number.isFinite));
  const [x1,y1,x2,y2,x3,y3]=first;
  const u=[x3-x2,y3-y2],v=[x3-2*x2+x1,y3-2*y2+y1],norm=Math.hypot(...u);
  // Cubic one-sided signed curvature at t=1; from serialized coordinates, not a fit.
  const k=norm>1e-8?(2/3)*(u[0]*v[1]-u[1]*v[0])/norm**3:null;
  return {name,width:w,height:h,radius,smoothing,preserveSmoothing,d,firstCubicEndCurvature:k,arcCurvature:1/radius,curvatureRatio:k===null?null:k*radius};
});
const by=name=>samples.find(s=>s.name===name);
assert.notEqual(by('round-12').d,by('smooth-12').d,'smaller radius has transition space');
assert.equal(by('round-28').d,by('smooth-28-default').d,'default at half-height clamps smoothing to zero');
assert.notEqual(by('round-28').d,by('smooth-28-preserved').d,'preserveSmoothing changes shape at half-height');
assert.notEqual(by('smooth-22-default').d,by('smooth-22-preserved').d,'budget conflict changes the path');
assert.ok(Math.abs(by('smooth-12').curvatureRatio-1)>.1,'serialized cubic-to-arc curvature is not equal in this sample');
assert.ok(Math.abs(by('smooth-28-preserved').curvatureRatio-1)>.01,'preserving visual smoothing does not prove exact G2');
const results={package:pkg.name,version:pkg.version,license:pkg.license,bounds:{width:w,height:h},method:'Direct emitted path. Signed cubic end curvature compared to 1/radius of following circular arc. Values approximate from four-decimal serialized controls; no G2 proof.',checks:6,samples};
writeFileSync(new URL('results.json',base),JSON.stringify(results,null,2)+'\n');
// Native SVG output is the upstream library's actual path, not another path generator.
const e=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const specimens=[['round-12','Circular · r=12','No smoothing'],['smooth-12','Smoothing .6 · r=12','Transition space available'],['smooth-28-default','Smoothing .6 · r=28','Default: identical to circular cap'],['smooth-28-preserved','Preserve smoothing · r=28','Different silhouette, not exact G2']];
let groups=specimens.map(([name,title,caption],i)=>{const x=32+i%2*320,y=86+Math.floor(i/2)*166,s=by(name);return `<g transform="translate(${x} ${y})"><text x="0" y="0" font-weight="600" font-size="16">${e(title)}</text><rect x="0" y="19" width="240" height="112" fill="none" stroke="#a6b5a7" stroke-dasharray="3 4"/><path d="${e(s.d)}" transform="translate(0 19) scale(2)" fill="#315844"/><text x="0" y="151" font-size="12" fill="#59665b">${e(caption)}</text></g>`}).join('');
writeFileSync(new URL('specimens.svg',base),`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 674 432" width="674" height="432" role="img" aria-labelledby="title desc"><title id="title">Smoothing has a spatial budget</title><desc id="desc">Four shapes generated directly by figma-squircle 1.1.0. At radius half the shape height, the default smoothed shape becomes identical to the circular capsule, while preserve smoothing changes the path.</desc><rect width="674" height="432" fill="#f8f7f1"/><g font-family="system-ui,sans-serif" fill="#202823"><text x="32" y="36" font-weight="600" font-size="23">Smoothing has a spatial budget.</text>${groups}</g></svg>`);
console.log(`PASS: ${results.checks} boundary assertions, ${samples.length} upstream-generated paths.`);
