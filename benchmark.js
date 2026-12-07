const E=require("./docs/engine.js");
const {performance}=require("node:perf_hooks");
const rows=["sale_id,store,units,price,unit_cost"];
for(let i=0;i<10000;i++) rows.push(i+",Store "+(i%20)+",2,100.00,60.00");
const input=rows.join("\n");
const times=[];
for(let i=0;i<5;i++){
  const start=performance.now();
  const result=E.aggregate(input);
  const summary=E.summarize(result.stores);
  times.push(performance.now()-start);
  if(result.accepted!==10000||result.errors.length||summary.revenue!==200000000||summary.cost!==120000000)throw Error("Incorrect benchmark totals");
}
times.sort((a,b)=>a-b);
console.log(JSON.stringify({rows:10000,stores:20,runs:5,median_ms:Number(times[2].toFixed(2)),min_ms:Number(times[0].toFixed(2)),max_ms:Number(times[4].toFixed(2)),scope:"CSV parsing and aggregation only; excludes human review, browser rendering and file acquisition"}));
