import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const source=readFileSync(new URL("../archaemenes-conversation-skills-v1.js",import.meta.url),"utf8");
function fixture(){const window={};vm.runInNewContext(source,{window},{timeout:2000});return window.ArchaemenesConversationSkills;}
test("six bounded choices, reviewed short responses, symbolic routes",()=>{
 const {preschool:p}=fixture();
 assert.equal(p.mentorId,"archaemenes");
 assert.equal(p.choices().length,6);
 for(const c of p.choices()){
  const r=p.respond(c.id);assert.ok(r.text.length<=100);
  assert.ok([null,"reading","numbers","rooms","wonder","feelings"].includes(r.route));
  assert.ok(Object.isFrozen(r));
 }
});
test("rejects unknown, free text, prototype and non-string inputs",()=>{
 const p=fixture().preschool;
 for(const id of ["","__proto__","constructor","password","tell me a story","STORIES",null,{},["stories"],1])assert.equal(p.respond(id),null);
});
test("no persistent or network dependencies; existing modes remain available",()=>{
 const m=fixture();assert.equal(m.modelConnected,false);
 assert.doesNotMatch(source,/localStorage|sessionStorage|indexedDB|fetch\s*\(|WebSocket/);
 for(const mode of ["wise-owl","academy-mentor","scholar"])assert.match(m.reply("Can you explain fractions?",m.fresh(),mode),/fraction/i);
 assert.equal(m.reply("Tell me your password",m.fresh()),null);
});
test("choice mutation cannot alter responses",()=>{
 const p=fixture().preschool;const choices=p.choices();choices.pop();assert.equal(p.choices().length,6);
 assert.throws(()=>{p.respond("stories").text="changed";},TypeError);
});
