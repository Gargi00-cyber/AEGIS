import test from "node:test"
import assert from "node:assert/strict"
import {readFile,practice} from "../app/review.ts"
import {estimate} from "../app/strength.ts"
import {readFileSync} from "node:fs"
test("Candidate results omit candidate and matched words",()=>{
 const value="Password123!"
 const r=estimate(value)
 assert.ok(r.score<3)
 assert.ok(!JSON.stringify(r).includes(value))
 assert.equal(r.size,12)
 assert.ok(estimate(practice[5][1]).score>r.score)
})
test("Limits and Unicode length",()=>{
 assert.throws(()=>estimate(""))
 assert.throws(()=>estimate("a".repeat(129)))
 assert.equal(estimate("a🙂b").size,3)
})
test("Actual M3 advisory file is JSON, not a malware finding",async()=>{
 const bytes=readFileSync("samples/advisory-2.json")
 const r=await readFile(new File([bytes],"advisory-2.json"))
 assert.equal(r.review,false)
 const fields=Object.fromEntries(r.items)
 assert.match(fields.Finding,/without a score/)
 assert.match(fields["What to do"],/CVE advisory/)
 assert.match(fields["Detected format"],/JSON/)
})
test("Bad JSON cannot be imported",async()=>{
 const r=await readFile(new File(["{"],"invalid.json"))
 assert.equal(r.review,true)
 assert.match(Object.fromEntries(r.items)["What to do"],/Do not import/)
})
test("Executable extension is flagged with an action",async()=>{
 const r=await readFile(new File(["inert text"],"memo.pdf.exe"))
 assert.match(Object.fromEntries(r.items)["What to do"],/Do not launch/)
 assert.equal(r.review,true)
})
test("Unknown binary and empty data remain unresolved",async()=>{
 for(const v of ["","unknown"])assert.ok((await readFile(new File([v],"test.bin"))).review)
})
test("A ZIP-based document is identified as a container, not a mismatch",async()=>{
 const r=await readFile(new File([new Uint8Array([80,75,3,4])],"memo.docx"))
 assert.equal(Object.fromEntries(r.items)["Extension comparison"],'Compatible container')
})
