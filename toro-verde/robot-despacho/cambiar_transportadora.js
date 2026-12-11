// Ronald 9-12: «cuando haya errores de que no generó la guía (como lo mencionan en el grupo de Supli), el sistema debe entender: cambiar de transportadora y notificarle a Karen».
// Uso: node cambiar_transportadora.js <id_pedido> [--hacer]   (sin --hacer solo dice qué haría). Imprime JSON {id, antes, despues, ok, motivo}.
// Regla: Interrapidísimo ↔ Envía (Coordinadora u otra → Envía). Si el cliente RECLAMA EN OFICINA de Inter no se cambia (la dirección es la oficina): queda para Karen.
const {chromium}=require('playwright');(async()=>{const [id,hacer]=[process.argv[2],process.argv.includes('--hacer')];
const b=await chromium.launch();const c=await b.newContext({storageState:'/tmp/dropi/estado.json',locale:'es-CO',userAgent:'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'});const p=await c.newPage();let auth=null;p.on('request',r=>{const h=r.headers();if(!auth&&h['x-authorization'])auth=h['x-authorization']});
await p.goto('https://app.dropi.co/dashboard/orders',{waitUntil:'networkidle',timeout:60000});
const call=(m,u,body)=>p.evaluate(async([m,u,body,a])=>{const r=await fetch('https://api.dropi.co/api'+u,{method:m,headers:{'x-authorization':a,'accept':'application/json','content-type':'application/json'},body:body?JSON.stringify(body):undefined});let j=null;try{j=await r.json()}catch(e){};return {s:r.status,j}},[m,u,body,auth]);
const out={id:+id,ok:false};try{
const o=(await call('GET','/orders/myorders/'+id)).j.objects;const cur=o.distribution_company_id,TR={2:'ENVIA',3:'INTERRAPIDISIMO',5:'COORDINADORA'};out.antes=TR[cur]||((o.distribution_company||{}).name)||cur;out.estado=o.status;
if(/RECLAMA|OFICINA/i.test(o.dir||'')&&cur===3){out.motivo='reclama en oficina de Interrapidísimo: no se cambia la transportadora';}
else if(!/^(PENDIENTE|GUIA_GENERADA|PREPARADO PARA TRANSPORTADORA)$/.test(o.status||'')){out.motivo='el pedido está en '+o.status+': ya no se cambia';}
else{const nuevo=cur===2?3:2;out.despues=TR[nuevo];
 if(hacer){const r=await call('PUT','/orders/myorders/'+id,{distribution_company_id:nuevo,shipping_company:TR[nuevo]});out.put=r.s;
  const v=(await call('GET','/orders/myorders/'+id)).j.objects;out.ok=v.distribution_company_id===nuevo;out.ahora=TR[v.distribution_company_id]||v.distribution_company_id;
  if(!out.ok)out.motivo='Dropi no dejó cambiar la transportadora por sistema';}
 else out.motivo='prueba (sin --hacer)';}
}catch(e){out.motivo='error: '+e.message}
console.log(JSON.stringify(out));await b.close()})();
