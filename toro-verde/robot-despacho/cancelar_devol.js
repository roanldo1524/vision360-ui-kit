// Ronald 8-12: cliente con muchas devoluciones que no consigna el anticipo → «cancelamos la orden, cancelado por devoluciones».
// Cancela UN pedido que siga en PENDIENTE CONFIRMACION y le pone la etiqueta CAN/X DEVOLUCIONES (44403). Nunca toca otro estado.
// Uso: node cancelar_devol.js <id> "<motivo>"
const {chromium}=require('playwright');(async()=>{const [id,motivo]=process.argv.slice(2);
const b=await chromium.launch();const c=await b.newContext({storageState:'/tmp/dropi/estado.json',locale:'es-CO',userAgent:'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'});const p=await c.newPage();let auth=null;p.on('request',r=>{const h=r.headers();if(!auth&&h['x-authorization'])auth=h['x-authorization']});
await p.goto('https://app.dropi.co/dashboard/orders',{waitUntil:'networkidle',timeout:60000});
const call=(m,u,body)=>p.evaluate(async([m,u,body,a])=>{const r=await fetch('https://api.dropi.co/api'+u,{method:m,headers:{'x-authorization':a,'accept':'application/json','content-type':'application/json'},body:body?JSON.stringify(body):undefined});let j=null;try{j=await r.json()}catch(e){};return {s:r.status,j}},[m,u,body,auth]);
const g=await call('GET','/orders/myorders/'+id);const o=g.j&&g.j.objects;
if(!o){console.log('NO_EXISTE',id);await b.close();return}
if(o.status!=='PENDIENTE CONFIRMACION'){console.log('NO_TOCO',id,o.status);await b.close();return}
const r=await call('PUT','/orders/myorders/'+id,{status:'CANCELADO',reasonComment:('Cancelado por devoluciones: '+(motivo||'no consignó el anticipo')).slice(0,250)});
await call('POST','/tags/createorderstags',{order_id:+id,tag_id:44403});
const v=await call('GET','/orders/myorders/'+id);console.log('CANCELADO_DEVOL',id,v.j.objects.status,r.s);await b.close()})();
