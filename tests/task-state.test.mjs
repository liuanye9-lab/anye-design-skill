import {test} from "node:test";import assert from "node:assert/strict";import {initialState,transition,preview} from "../scripts/lib/task-state.mjs";
const send=(s,type,extra={})=>transition(s,{type,...extra});
test("blocked disclosure and stale data cannot become preview",()=>{
 let s=send(initialState(),"edit",{key:"scope",value:"all"});s=send(s,"review");assert.equal(s.phase,"draft");assert.equal(s.error,"scope");assert.deepEqual(preview(s.settings),[]);
 s=send(s,"edit",{key:"scope",value:"own"});s=send(s,"edit",{key:"fresh",value:false});s=send(s,"review");assert.equal(s.error,"fresh");
 s=send(s,"edit",{key:"fresh",value:true});s=send(s,"review");assert.equal(s.phase,"review");assert.deepEqual(s.snapshot.map(x=>x.storeId),["north","south"]);assert.equal(s.snapshot[0].sales,16480);assert.equal(s.snapshot[1].sales,12720);
});
test("failure preserves reviewed snapshot, retry and duplicate events commit only once",()=>{
 let s=send(initialState(),"review");const snapshot=JSON.stringify(s.snapshot);s=send(s,"start");const first=s.token;assert.equal(send(s,"start"),s);s=send(s,"settle",{token:first,ok:false});assert.equal(s.phase,"failed");assert.equal(JSON.stringify(s.snapshot),snapshot);assert.equal(s.commitCount,0);
 s=send(s,"start");assert.notEqual(s.token,first);assert.equal(send(s,"settle",{token:first,ok:true}),s);s=send(s,"settle",{token:s.token,ok:true});assert.equal(s.phase,"scheduled");assert.equal(s.commitCount,1);assert.equal(send(s,"settle",{token:s.token,ok:true}),s);
 s=send(s,"pause");assert.equal(s.phase,"paused");s=send(s,"resume");assert.equal(s.phase,"scheduled");assert.equal(s.commitCount,1)
});
test("cancel invalidates an in-flight token; editing invalidates review",()=>{
 let s=send(initialState(),"review");s=send(s,"start");const token=s.token;s=send(s,"cancel");assert.equal(s.phase,"review");assert.equal(send(s,"settle",{token,ok:true}),s);s=send(s,"edit",{key:"time",value:"09:00"});assert.equal(s.phase,"draft");assert.equal(s.snapshot,null);assert.equal(send(s,"start"),s)
});
