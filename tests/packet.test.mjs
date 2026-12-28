import {test} from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,mkdirSync,readFileSync,writeFileSync,existsSync,rmSync,readdirSync} from "node:fs";
import {tmpdir} from "node:os";
import {resolve,dirname} from "node:path";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import {initBenchmark} from "../scripts/anye-benchmark.mjs";
import {loadCommon,preparePacket,pinnedSkill,pinnedSnapshot,verifyPacket} from "../scripts/anye-packet.mjs";
const hash=x=>createHash("sha256").update(x).digest("hex");
const read=p=>JSON.parse(readFileSync(p,"utf8"));
function setup(fn){
 const root=mkdtempSync(resolve(tmpdir(),"anye-packet-test-"));
 try{
  const checkout=resolve(root,"source"),inputRoot=resolve(checkout,"evaluation/held-out"),plan=resolve(checkout,".plan"),sandbox=resolve(root,"sandbox");
  for(const p of [inputRoot,sandbox])mkdirSync(p,{recursive:true});
  const write=(p,b)=>{mkdirSync(dirname(p),{recursive:true});writeFileSync(p,b)};
  const brief="Design an original specimen.\n",asset=Buffer.from([0,1,2,3,255]),tasks=[{id:"test",brief:"planning pointer"}];
  write(resolve(inputRoot,"brief.md"),brief);
  write(resolve(inputRoot,"asset.bin"),asset);
  write(resolve(inputRoot,"tasks.json"),JSON.stringify({tasks}));
  write(resolve(inputRoot,"packet-inputs.json"),JSON.stringify({version:1,tasks:[{id:"test",briefFile:"brief.md",briefSha256:hash(brief),assets:[{source:"asset.bin",destination:"assets/asset.bin",sha256:hash(asset)}]}]}));
  initBenchmark(plan,tasks,1,["baseline","v2.2-dis"]);
  const assignments=read(resolve(plan,"assignments.private.json")).assignments;
  const variants=Object.fromEntries([assignments[0].left,assignments[0].right].map(a=>[a.variant,a.id]));
  const git=(...a)=>execFileSync("git",["-C",checkout,...a],{stdio:["ignore","pipe","pipe"]}).toString().trim();
  git("init");write(resolve(checkout,"SKILL.md"),"PINNED skill");
  write(resolve(checkout,"references/geometry.md"),"PINNED references");
  write(resolve(checkout,"scripts/anye-audit.mjs"),"runtime");
  write(resolve(checkout,"scripts/anye-benchmark.mjs"),"PRIVATE test script");
  write(resolve(inputRoot,"secret-results.md"),"PRIVATE result do not expose");
  git("add","SKILL.md","references","scripts","evaluation");
  git("-c","user.name=Packet Logic Test","-c","user.email=test@example.invalid","commit","-m","synthetic pinned fixture");
  const revision=git("rev-parse","HEAD");
  write(resolve(checkout,"SKILL.md"),"CHANGED after pin");
  const revisions={"v2.2-dis":{checkout,revision}};
  fn({plan,inputRoot,checkout,sandbox,variants,revision,revisions,brief,asset});
 }finally{rmSync(root,{recursive:true,force:true})}
}
test("baseline receives exactly frozen brief and asset, not evaluation or Skill",()=>setup(o=>{
 const out=resolve(o.sandbox,"one");
 const result=preparePacket({...o,artifact:o.variants.baseline,out});
 assert.deepEqual(readdirSync(out).sort(),["BRIEF.md","assets"]);
 assert.equal(readFileSync(resolve(out,"BRIEF.md"),"utf8"),o.brief);
 assert.deepEqual(readFileSync(resolve(out,"assets/asset.bin")),o.asset);
 const receipt=read(result.receipt);
 assert.equal(receipt.independentContext,false);
 assert.equal(receipt.skillProjectionHash,"none");
 assert.equal(receipt.briefHash,hash(o.brief));
 assert.equal(receipt.receiptStatus,"prepared-only");
}));
test("candidate uses pinned immutable runtime, with identical common inputs and no evaluation files",()=>setup(o=>{
 const out=resolve(o.sandbox,"candidate");
 const result=preparePacket({...o,artifact:o.variants["v2.2-dis"],out});
 assert.deepEqual(readdirSync(out).sort(),[".skill","BRIEF.md","assets"]);
 const skill=resolve(out,".skill/anye-design");
 assert.equal(readFileSync(resolve(skill,"SKILL.md"),"utf8"),"PINNED skill");
 assert.ok(existsSync(resolve(skill,"scripts/anye-audit.mjs")));
 assert.ok(!existsSync(resolve(skill,"scripts/anye-benchmark.mjs")));
 assert.ok(!existsSync(resolve(skill,"evaluation")));assert.ok(!existsSync(resolve(skill,".git")));
 const receipt=read(result.receipt),common=loadCommon(o.inputRoot,"test");
 assert.equal(receipt.promptRevision,o.revision);
 assert.equal(receipt.briefHash,common.briefHash);
 assert.equal(receipt.assetsHash,common.assetsHash);
 assert.equal(receipt.independentContext,false);
}));
test("changed evidence, floating revision, and unsafe output are refused",()=>setup(o=>{
 assert.throws(()=>pinnedSkill(o.checkout,"HEAD"),/full 40-character/);
 assert.throws(()=>preparePacket({...o,artifact:o.variants.baseline,out:resolve(o.plan,"bad")}),/outside/);
 const out=resolve(o.sandbox,"changed");
 writeFileSync(resolve(o.inputRoot,"asset.bin"),"replacement");
 assert.throws(()=>preparePacket({...o,artifact:o.variants.baseline,out}),/hash mismatch/);
 assert.ok(!existsSync(out));
}));
test("missing variant pin and reused packet receipts are refused",()=>setup(o=>{
 assert.throws(()=>preparePacket({...o,revisions:{},artifact:o.variants["v2.2-dis"],out:resolve(o.sandbox,"no-pin")}),/Missing pinned/);
 preparePacket({...o,artifact:o.variants.baseline,out:resolve(o.sandbox,"one")});
 assert.throws(()=>preparePacket({...o,artifact:o.variants.baseline,out:resolve(o.sandbox,"other")}),/receipt already exists/);
}));

test("preflight detects modifications and extra instructions after preparation",()=>setup(o=>{
 const out=resolve(o.sandbox,"verify"),r=preparePacket({...o,artifact:o.variants.baseline,out});
 assert.deepEqual(verifyPacket(out,r.receipt),{verifiedPreparedBytes:true,files:2,independentContext:false});
 writeFileSync(resolve(out,"AGENTS.md"),"additional hidden prompt");
 assert.throws(()=>verifyPacket(out,r.receipt),/Unexpected file/);
 rmSync(resolve(out,"AGENTS.md"));
 writeFileSync(resolve(out,"BRIEF.md"),"modified");
 assert.throws(()=>verifyPacket(out,r.receipt),/Prepared file changed/);
}));

test("connector snapshot verifies exact Git blob bytes; modified files are refused",()=>setup(o=>{
 const snapshot=resolve(o.sandbox,"snapshot"),runtime=resolve(snapshot,"runtime");
 mkdirSync(runtime,{recursive:true});const contents=Buffer.from("synthetic verified skill");
 writeFileSync(resolve(runtime,"SKILL.md"),contents);
 const blob=createHash("sha1").update("blob "+contents.length+"\0").update(contents).digest("hex");
 const m={version:1,repository:"fixture",revision:o.revision,tree:"b".repeat(40),projection:"declared-runtime-v1",files:[{path:"SKILL.md",mode:"100644",blob,bytes:contents.length}]};
 writeFileSync(resolve(snapshot,"snapshot.private.json"),JSON.stringify(m));
 const files=pinnedSnapshot(snapshot,o.revision);assert.deepEqual(files,[{path:".skill/anye-design/SKILL.md",bytes:contents}]);
 writeFileSync(resolve(runtime,"SKILL.md"),"tampered");
 assert.throws(()=>pinnedSnapshot(snapshot,o.revision),/blob changed/);
}));
