// Ronald 8-12: «envías por el grupo un pantallazo del descuento donde se evidencien los datos del cliente y por cuánto está la orden dentro de Dropi».
// Abre el pedido en Mis Pedidos (fila con cliente, estado, CON/SIN RECAUDO) y su detalle (lupa, con el total). Solo mira, no cambia nada.
// Uso: node pantallazo_abono.js <id> → /tmp/dropi/evidencias/abono_<id>.png
const {chromium}=require('playwright');const fs=require('fs');(async()=>{const id=process.argv[2];const b=await chromium.launch();
const c=await b.newContext({storageState:'/tmp/dropi/estado.json',viewport:{width:2200,height:1300},locale:'es-CO',userAgent:'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'});const p=await c.newPage();
await p.route(/./,r=>r.request().method()==='GET'?r.continue():r.abort());
await p.route(/myorders\/v2\?/,r=>{const u=r.request().url();const d=new Date(Date.now()-90*864e5).toISOString().slice(0,10);return r.continue({url:u.replace(/from=[0-9-]+/,'from='+d)})});
await p.goto('https://app.dropi.co/dashboard/orders',{waitUntil:'networkidle',timeout:60000});await p.fill('input[placeholder*="uscar"]',id);await p.keyboard.press('Enter');await p.waitForTimeout(6000);
fs.mkdirSync('/tmp/dropi/evidencias',{recursive:true});const f='/tmp/dropi/evidencias/abono_'+id+'.png';
try{const row=p.locator('tr',{hasText:id}).first();await row.locator('i.fa-search, .fa-search, [class*="search"]').first().click({timeout:8000});await p.waitForTimeout(5000);await p.evaluate(()=>{document.querySelectorAll('*').forEach(e=>{if(e.scrollTop>0)e.scrollTop=0});window.scrollTo(0,0)});await p.waitForTimeout(800)}catch(e){console.log('SIN_DETALLE',e.message.slice(0,80))}
await p.screenshot({path:f,clip:{x:0,y:0,width:2200,height:520}});console.log('PANTALLAZO',f);await b.close()})();
