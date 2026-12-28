import {test} from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,copyFileSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {resolve} from "node:path";
import {prepareReview,renderReview} from "../scripts/anye-review.mjs";
const review={trialId:"trial",task:"scene",brief:"Original brief",left:"a",right:"b",reviewerMode:"pending",verdicts:{overall:"pending"}};
function temp(fn){const dir=mkdtempSync(resolve(tmpdir(),"anye-review-"));try{fn(dir)}finally{rmSync(dir,{recursive:true,force:true})}}
test("review refuses missing real visual files; no placeholders",()=>temp(dir=>{const data=prepareReview(dir,[review],[]);assert.equal(data.pairs.length,0);assert.throws(()=>renderReview(data),/No complete actual screenshot/)}));
test("review payload excludes assignment variants and unsafe HTML",()=>temp(dir=>{
 // Real JPEG bytes copied only as program-test fixtures, not actual design screens.
 const files=["a1.jpg","a2.jpg","b1.jpg","b2.jpg"];for(const p of files)copyFileSync(resolve(import.meta.dirname,"../evaluation/held-out/sill/assets/sill-hero.jpg"),resolve(dir,p));
 const records=[{artifact:"a",variant:"secret-baseline",visualEvidence:files.slice(0,2)},{artifact:"b",variant:"secret-candidate",visualEvidence:files.slice(2)}];
 const data=prepareReview(dir,[{...review,brief:"<script>alert(1)</script>"}],records),html=renderReview(data);assert.equal(data.pairs.length,1);assert.ok(!html.includes("secret-baseline")&&!html.includes("secret-candidate"));assert.ok(!html.includes("<script>alert(1)</script>"));assert.ok(html.includes("data:image/jpeg;base64"));
}));
