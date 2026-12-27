import test from "node:test";
import assert from "node:assert/strict";
import {facts,narratives,checkClaim,validateNarrative} from "../scripts/lib/promotion-evidence.mjs";
test("appearance, design intent and unsupported performance remain different classes",()=>{
 assert.ok(checkClaim("form",{asProven:true}));assert.ok(checkClaim("material"));assert.equal(checkClaim("material",{asProven:true}),false);assert.equal(checkClaim("precision"),false);assert.equal(checkClaim("focus"),false);assert.equal(checkClaim("missing"),false);assert.equal(facts.operation.scope,"intent");
});
test("audience routes change priority while retaining same facts and real next action",()=>{
 for(const route of ["material","ritual"])assert.ok(validateNarrative(route));assert.deepEqual([...narratives.material.claimIds].sort(),[...narratives.ritual.claimIds].sort());assert.notEqual(narratives.material.start,narratives.ritual.start);assert.equal(validateNarrative("fake"),false);
});
