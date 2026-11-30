// Ronald 30-11: «toca etiquetar en Dropi pedido repetido y cancelarlo». Los represados del Black Friday quedaron dobles
// (Lucid Sales los subió solo al volver el stock y migrar_represados.py también). Lee /tmp/dropi/dup_cancelar.json
// [{cancelar, queda, tel, total}] y a cada «cancelar» le pone la etiqueta PEDIDO REPETIDO (si existe) y lo pasa a CANCELADO
// con el motivo. Solo toca pedidos que sigan en PENDIENTE CONFIRMACION. Uso: node cancelar_repetidos.js [prueba]
const {chromium}=require('playwright');const fs=require('fs');const PRUEBA=process.argv[2]==='prueba';
(async()=>{const L=JSON.parse(fs.readFileSync('/tmp/dropi/dup_cancelar.json'));
const b=await chromium.launch();const c=await b.newContext({storageState:'/tmp/dropi/estado.json',locale:'es-CO',userAgent:'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'});const p=await c.newPage();
let auth=null;p.on('request',r=>{const h=r.headers();if(!auth&&h['x-authorization'])auth=h['x-authorization']});
await p.goto('https://app.dropi.co/dashboard/orders',{waitUntil:'networkidle',timeout:60000});
const call=(m,u,body)=>p.evaluate(async([m,u,body,a])=>{const r=await fetch('https://api.dropi.co/api'+u,{method:m,headers:{'x-authorization':a,'accept':'application/json','content-type':'application/json'},body:body?JSON.stringify(body):undefined});let j=null;try{j=await r.json()}catch(e){};return {s:r.status,j}},[m,u,body,auth]);
// etiqueta PEDIDO REPETIDO: se busca entre las etiquetas de la cuenta; si no existe, se intenta crear
let tag=null;const t=await call('GET','/tags?result_number=500');const lt=((t.j&&(t.j.objects||t.j.data))||[]);
const f=lt.find(x=>/REPETID/i.test(x.tag_name||x.name||''));if(f)tag=f.id;
if(!tag&&!PRUEBA){const n=await call('POST','/tags',{tag_name:'PEDIDO REPETIDO',color:'#6c757d'});tag=n.j&&(n.j.objects||n.j.data||{}).id||null;console.log('TAG_NUEVA',n.s,tag)}
console.log('TAG',tag);let ok=0,mal=0;
for(const x of L){const d=await call('GET','/orders/myorders/'+x.cancelar);const o=(d.j&&d.j.objects)||{};
  if(o.status!=='PENDIENTE CONFIRMACION'){console.log('SALTA',x.cancelar,o.status);continue}
  if(PRUEBA){console.log('CANCELARIA',x.cancelar,'queda',x.queda);ok++;continue}
  if(tag)await call('POST','/tags/createorderstags',{order_id:x.cancelar,tag_id:tag});
  const r=await call('PUT','/orders/myorders/'+x.cancelar,{status:'CANCELADO',reasonComment:'PEDIDO REPETIDO: el mismo pedido quedó subido dos veces (represados Black Friday). Se deja el pedido '+x.queda+'.'});
  if(r.s===200&&r.j&&r.j.isSuccess!==false){ok++;console.log('CANCELADO',x.cancelar,'queda',x.queda)}else{mal++;console.log('ERROR',x.cancelar,r.s,r.j&&r.j.message)}
  await p.waitForTimeout(300)}
console.log('REPETIDOS',PRUEBA?'PRUEBA':'HECHO','ok',ok,'error',mal);await b.close()})();
