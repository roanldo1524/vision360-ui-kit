// Ronald 8-12: «cancelamos un pedido por muchas devoluciones, después el cliente vuelve y consigna: deberás volver a subir el pedido
// restando el abono que haya hecho, con el id correcto, pero se monta desde Dropi, no desde Sales».
// Copia el pedido CANCELADO (cliente, dirección, ciudad, transportadora, producto y variación) en un pedido NUEVO de Dropi con el
// total = total viejo − abono, CON RECAUDO (o SIN RECAUDO si el abono cubre todo). No toca el pedido viejo.
// Uso: node resubir.js <id_cancelado> <abono>            → solo muestra lo que crearía (no crea nada)
//      node resubir.js <id_cancelado> <abono> --crear    → lo crea y escribe NUEVO <id> <total>
const {chromium}=require('playwright');(async()=>{const [viejo,abonoTxt,modo]=process.argv.slice(2);const abono=+abonoTxt||0;const CREAR=modo==='--crear';
const b=await chromium.launch();const c=await b.newContext({storageState:'/tmp/dropi/estado.json',locale:'es-CO',userAgent:'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'});const p=await c.newPage();let auth=null;p.on('request',r=>{const h=r.headers();if(!auth&&h['x-authorization'])auth=h['x-authorization']});
await p.goto('https://app.dropi.co/dashboard/orders',{waitUntil:'networkidle',timeout:60000});
const call=(m,u,body)=>p.evaluate(async([m,u,body,a])=>{const r=await fetch('https://api.dropi.co/api'+u,{method:m,headers:{'x-authorization':a,'accept':'application/json','content-type':'application/json'},body:body?JSON.stringify(body):undefined});let j=null;try{j=await r.json()}catch(e){};return {s:r.status,j}},[m,u,body,auth]);
const g=await call('GET','/orders/myorders/'+viejo);const o=g.j&&g.j.objects;if(!o){console.log('NO_EXISTE',viejo);await b.close();return}
if(!/CANCEL/.test(o.status)){console.log('NO_CANCELADO',viejo,o.status,'(solo se resuben pedidos cancelados)');await b.close();return}
const det=o.orderdetails||[];const viejoTotal=+o.total_order;const nuevo=Math.max(0,viejoTotal-abono);
// El precio de cada producto baja en proporción para que la suma dé el total nuevo (con 1 producto: precio = total nuevo / cantidad).
const suma=det.reduce((s,d)=>s+(+d.price)*(+d.quantity),0)||1;
const products=det.map(d=>({id:d.product.id,variation_id:d.variation_id||null,quantity:Math.round(+d.quantity),price:Math.round((+d.price)*nuevo/suma)}));
const rate=nuevo>0?'CON RECAUDO':'SIN RECAUDO';
const body={calculate_costs_and_shiping:true,state:o.state,city:o.city,client_email:o.client_email||'',name:o.name,surname:o.surname||'',dir:o.dir,zip_code:o.zip_code,colonia:o.colonia||'',dni:o.dni||'',
  notes:`Resubido del pedido ${viejo} (cancelado). Abono $${abono} aprobado por WhatsApp.`,payment_method_id:o.payment_method_id||1,phone:o.phone,rate_type:rate,type:'FINAL_ORDER',total_order:nuevo,
  shop_id:o.shop_id,distributionCompany:{id:o.distribution_company_id},distribution_company_id:o.distribution_company_id,products};
console.log('PLAN',JSON.stringify({viejo,cliente:o.name+' '+(o.surname||''),tel:o.phone,ciudad:o.city+' ('+o.state+')',dir:o.dir,transportadora:(o.distribution_company||{}).name,viejoTotal,abono,nuevo,rate,products}));
if(!CREAR){await b.close();return}
const r=await call('POST','/orders/myorders',body);console.log('POST',r.s,JSON.stringify(r.j).slice(0,400));
const id=r.j&&r.j.objects&&(r.j.objects.id||(r.j.objects[0]||{}).id);
if(id){const v=await call('GET','/orders/myorders/'+id);const n=v.j.objects;console.log('NUEVO',n.id,n.total_order,n.status,n.rate_type,n.city,n.phone)}
await b.close()})();
