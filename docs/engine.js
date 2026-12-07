/* Integer-cent arithmetic; synthetic data only. No network dependencies. */
(function(root){
"use strict";
function parseCSV(text){
  text=text.replace(/^\uFEFF/,"");let rows=[],row=[],field="",quoted=false,closed=false,line=1,start=1;
  const push=()=>{row.push(field);field="";closed=false;};
  const finish=()=>{push();if(row.some(x=>x.trim()!==""))rows.push({line:start,fields:row});row=[];};
  for(let i=0;i<text.length;i++){
    const ch=text[i];
    if(quoted){if(ch==='"'){if(text[i+1]==='"'){field+='"';i++;}else{quoted=false;closed=true;}}else{field+=ch;if(ch==="\n")line++;}continue;}
    if(ch===","){push();continue;}
    if(ch==="\r"||ch==="\n"){finish();if(ch==="\r"&&text[i+1]==="\n")i++;line++;start=line;continue;}
    if(closed)throw Error("Unexpected character after quoted field on line "+line);
    if(ch==='"'){if(field!=="")throw Error("Unexpected quote on line "+line);quoted=true;}else field+=ch;
  }
  if(quoted)throw Error("Unclosed quoted field");
  if(field!==""||row.length||closed)finish();
  if(!rows.length)throw Error("Empty CSV");
  const header=rows.shift().fields.map(x=>x.trim());
  const required=["sale_id","store","units","price","unit_cost"];
  if(new Set(header).size!==header.length||required.some(x=>!header.includes(x)))throw Error("Required columns: "+required.join(", "));
  return rows.map(r=>({line:r.line,valid:r.fields.length===header.length,record:Object.fromEntries(header.map((k,i)=>[k,r.fields[i]??""]))}));
}
function cents(s){s=s.trim();if(!/^\d{1,9}(\.\d{1,2})?$/.test(s))throw Error("Invalid monetary value");const [a,b=""]=s.split(".");return Number(a)*100+Number(b.padEnd(2,"0"));}
function safe(n){if(!Number.isSafeInteger(n))throw Error("Numeric range exceeded");return n;}
function aggregate(text){
 const groups=new Map(),seen=new Set(),errors=[];let accepted=0,grandRevenue=0,grandCost=0,grandUnits=0;
 for(const row of parseCSV(text)){try{
  const r=row.record,id=r.sale_id.trim(),store=r.store.trim(),u=r.units.trim();
  if(!row.valid||!id||!store||!/^\d{1,6}$/.test(u)||Number(u)<=0)throw Error("Invalid row");
  if(seen.has(id))throw Error("Duplicate sale ID");
  const units=Number(u),revenue=safe(cents(r.price)*units),cost=safe(cents(r.unit_cost)*units);
  const g=groups.get(store)||{store,units:0,revenue:0,cost:0};
  const next={store,units:safe(g.units+units),revenue:safe(g.revenue+revenue),cost:safe(g.cost+cost)};
  const gr=safe(grandRevenue+revenue),gc=safe(grandCost+cost),gu=safe(grandUnits+units);
  groups.set(store,next);seen.add(id);accepted++;grandRevenue=gr;grandCost=gc;grandUnits=gu;
 }catch(e){errors.push({line:row.line,reason:e.message});}}
 return {stores:[...groups.values()].sort((a,b)=>a.store.localeCompare(b.store)),accepted,errors};
}
function summarize(stores){return stores.reduce((a,g)=>({units:a.units+g.units,revenue:a.revenue+g.revenue,cost:a.cost+g.cost}),{units:0,revenue:0,cost:0});}
function margin(g){return g.revenue?((g.revenue-g.cost)/g.revenue*100).toFixed(2):null;}
function csvCell(v){let s=String(v);if(/^[\s]*[=+@\-]/.test(s)&&typeof v==="string")s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
function exportCSV(stores){return ["store,units,revenue,gross_profit,margin_pct",...stores.map(g=>[g.store,g.units,g.revenue/100,(g.revenue-g.cost)/100,margin(g)??""].map(csvCell).join(","))].join("\r\n");}
const api={parseCSV,aggregate,summarize,margin,exportCSV};if(typeof module!=="undefined")module.exports=api;else root.SalesEngine=api;
})(typeof globalThis!=="undefined"?globalThis:this);