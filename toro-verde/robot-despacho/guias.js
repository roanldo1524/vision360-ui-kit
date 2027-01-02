// Solo mira: número de guía, transportadora y estado de varios pedidos de Dropi (para el reporte a Supli).
// Uso: node guias.js <id1> <id2> ...   → una línea JSON por pedido: {"id","status","guia","dc"}
const {chromium}=require('playwright');(async()=>{const ids=process.argv.slice(2);
const b=await chromium.launch();const c=await b.newContext({storageState:'/tmp/dropi/estado.json',locale:'es-CO',userAgent:'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'});const p=await c.newPage();let auth=null;p.on('request',r=>{const h=r.headers();if(!auth&&h['x-authorization'])auth=h['x-authorization']});
await p.goto('https://app.dropi.co/dashboard/orders',{waitUntil:'networkidle',timeout:60000});
for(const id of ids){try{const g=await p.evaluate(async([u,a])=>{const r=await fetch('https://api.dropi.co/api'+u,{headers:{'x-authorization':a,'accept':'application/json','content-type':'application/json'}});return r.json()},['/orders/myorders/'+id,auth]);
const o=g.objects||{};console.log(JSON.stringify({id:String(id),status:o.status,guia:o.shipping_guide||'',dc:(o.distribution_company||{}).name||''}))}catch(e){console.log(JSON.stringify({id:String(id),error:String(e).slice(0,60)}))}}
await b.close()})();
