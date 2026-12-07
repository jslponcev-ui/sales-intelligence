"use strict";
const E=SalesEngine,$=id=>document.getElementById(id),fmt=new Intl.NumberFormat("es-PE",{style:"currency",currency:"PEN"});
const sample="sale_id,store,units,price,unit_cost\nS1,San Miguel,2,100,60\nS2,Miraflores,1,150,90\nS3,San Miguel,1,80,40\nS1,San Miguel,2,100,60\nS4,Miraflores,0,90,50\n";
let data;
function el(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;}
function selected(){return data.stores.filter(g=>!$("store").value||g.store===$("store").value);}
function render(){const stores=selected(),total=E.summarize(stores);$("revenue").textContent=fmt.format(total.revenue/100);$("profit").textContent=fmt.format((total.revenue-total.cost)/100);$("margin").textContent=E.margin(total)===null?"—":E.margin(total)+"%";$("units").textContent=total.units.toLocaleString("es-PE");
 $("rows").replaceChildren();$("bars").replaceChildren();
 const max=Math.max(1,...stores.map(g=>g.revenue));
 for(const g of stores){const tr=el("tr");for(const value of [g.store,g.units,fmt.format(g.revenue/100),fmt.format((g.revenue-g.cost)/100),E.margin(g)===null?"—":E.margin(g)+"%"])tr.append(el("td",value));$("rows").append(tr);
 const bar=el("div",undefined,"bar"),label=el("label"),track=el("div",undefined,"track"),fill=el("div",undefined,"fill");label.append(el("span",g.store),el("span",fmt.format(g.revenue/100)));fill.style.width=(g.revenue/max*100)+"%";track.append(fill);bar.append(label,track);$("bars").append(bar);}
 $("quality").textContent=data.accepted+" registros aceptados · "+data.errors.length+" rechazados (archivo completo).";
 $("errors").replaceChildren(...data.errors.map(e=>el("li","Línea "+e.line+": "+e.reason)));
}
function load(text,name){try{data=E.aggregate(text);$("store").replaceChildren(new Option("Todas",""),...data.stores.map(g=>new Option(g.store,g.store)));$("status").textContent=name+" · Procesamiento local · PEN";render();}catch(e){$("status").textContent="No se cargó el archivo: "+e.message+"; se conserva el reporte anterior.";}}
$("sample").addEventListener("click",()=>load(sample,"Datos sintéticos"));
$("store").addEventListener("change",render);
$("file").addEventListener("change",async ev=>{const f=ev.target.files[0];if(!f)return;if(f.size>5000000){$("status").textContent="Límite: 5 MB.";return;}try{load(await f.text(),f.name);}catch(e){$("status").textContent="No se pudo leer el archivo."; }finally{ev.target.value="";}});
$("download").addEventListener("click",()=>{const url=URL.createObjectURL(new Blob(["\uFEFF",E.exportCSV(selected())],{type:"text/csv;charset=utf-8"}));const a=el("a");a.href=url;a.download="reporte-ventas.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
load(sample,"Datos sintéticos");