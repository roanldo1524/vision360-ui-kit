// Reactiva pedidos que el robot canceló por error como «repetidos» (Ronald 21-12). Uso: node reactivar.js id1 id2 ...
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const c=await b.newContext({storageState:'/tmp/dropi/estado.json',locale:'es-CO',userAgent:'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'});const p=await c.newPage();let auth=null;p.on('request',r=>{const h=r.headers();if(!auth&&h['x-authorization'])auth=h['x-authorization']});
await p.goto('https://app.dropi.co/dashboard/orders',{waitUntil:'networkidle',timeout:60000});
const call=(m,u,body)=>p.evaluate(async([m,u,body,a])=>{const r=await fetch('https://api.dropi.co/api'+u,{method:m,headers:{'x-authorization':a,'accept':'application/json','content-type':'application/json'},body:body?JSON.stringify(body):undefined});let j=null;try{j=await r.json()}catch(e){};return {s:r.status,j}},[m,u,body,auth]);
for(const id of process.argv.slice(2)){const d=await call('GET','/orders/myorders/'+id);const o=(d.j&&d.j.objects)||{};
 if(o.status!=='CANCELADO'){console.log('SALTA',id,o.status);continue}
 const r=await call('PUT','/orders/myorders/'+id,{status:'PENDIENTE CONFIRMACION',reasonComment:'Reactivado: el robot lo canceló por error como repetido (era la orden que reemplaza a una editada).'});
 const v=await call('GET','/orders/myorders/'+id);console.log('REACTIVAR',id,r.s,(r.j&&r.j.message)||'',' → ahora',(v.j&&v.j.objects||{}).status)}
await b.close()})();
