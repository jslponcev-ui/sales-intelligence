const {test}=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),E=require("./docs/engine.js");
const header="sale_id,store,units,price,unit_cost\n";
test("sample totals and rejected records",()=>{const r=E.aggregate(fs.readFileSync("docs/sample.csv","utf8"));assert.equal(r.accepted,3);assert.deepEqual(r.errors.map(x=>x.line),[5,6]);assert.deepEqual(E.summarize(r.stores),{units:4,revenue:43000,cost:25000});assert.equal(E.margin(E.summarize(r.stores)),"41.86");});
test("quoted CSV and exact cents",()=>{const r=E.aggregate(header+'1,"Store, A",3,0.10,0.01\r\n');assert.equal(r.stores[0].store,"Store, A");assert.equal(r.stores[0].revenue,30);});
test("reject invalid money, extra columns and duplicate IDs",()=>{const r=E.aggregate(header+"a,A,1,NaN,0\nb,A,1,1,0,extra\nc,A,1,0,0\nc,A,1,1,1");assert.equal(r.accepted,1);assert.equal(r.errors.length,3);assert.equal(E.margin(r.stores[0]),null);});
test("invalid headers and quoting",()=>{assert.throws(()=>E.aggregate("a,b\n1,2"));assert.throws(()=>E.aggregate(header+'a,"bad'));});
test("spreadsheet formula injection is escaped",()=>{const r=E.aggregate(header+"a,=1+1,1,2,3");assert.match(E.exportCSV(r.stores),/"'=1\+1"/);});
test("multiline quoted field and BOM",()=>{const r=E.aggregate("\uFEFF"+header+'a,"North\nShop",1,2,1\nb,B,0,2,1');assert.equal(r.accepted,1);assert.equal(r.errors[0].line,4);});
test("numeric overflow rejected",()=>{const r=E.aggregate(header+"a,A,999999,999999999.99,0");assert.equal(r.accepted,0);});
