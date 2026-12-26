if(["98971351","98941519","98930036"].includes(process.argv[2]))process.argv[3]="479800";/* 2 galones BF: total 479.800 */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const c=await b.newContext({storageState:'/tmp/dropi/estado.json',locale:'es-CO',viewport:{width:1500,height:1000},userAgent:'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'});const p=await c.newPage();
const ID=process.argv[2],PRECIO=process.argv[3],TRANS=process.argv[4],GUARDAR=process.argv[5]==='guardar';
const apis=[];p.on('response',async r=>{if(/api(-v2)?\.dropi\.co\/api\/orders/.test(r.url())&&r.request().method()!=='GET'){let t='';try{t=(await r.text()).slice(0,300)}catch(e){};apis.push(r.request().method()+' '+r.status()+' '+r.url().slice(0,90)+' '+t)}});
await p.goto('https://app.dropi.co/dashboard/orders',{waitUntil:'networkidle',timeout:60000});
const box=await p.$('input[placeholder*="uscar"], input[type=search]');await box.fill(ID);await p.keyboard.press('Enter');await p.waitForTimeout(4000);
await p.click(`[data-cy="orders-row-edit-${ID}"]`);await p.waitForTimeout(6000);
const modal=p.locator('.modal-content, [role=dialog]').last();
const ins=await p.$$eval('input',e=>e.filter(i=>i.offsetParent).map((i,k)=>k+':'+(i.type||'')+':'+(i.getAttribute('formcontrolname')||i.name||i.id||'')+':'+i.value));console.log('INPUTS',ins.join(' || '));
const CANT=process.env.CANT||'';/* Ronald 25-11: producto y cantidad tal cual el último resumen del chat */
if(CANT){const ci=p.locator('input[formcontrolname="cantidad"], input[name="cantidad"], input#cantidad').first();await ci.click({clickCount:3});await ci.fill(CANT);await ci.press('Tab');await p.waitForTimeout(2500);console.log('CANTIDAD',CANT)}
/* UNIT=1 (robot.sh): PRECIO es precio por unidad, como siempre; sin UNIT (correcciones a mano): PRECIO es el TOTAL del pedido */const UNIT=process.env.UNIT==='1';let QACT=CANT;if(!QACT){try{QACT=await p.locator('input[formcontrolname="cantidad"], input[name="cantidad"], input#cantidad').first().inputValue({timeout:5000})}catch(e){QACT=''}}if(QACT&&+QACT>1&&!CANT)console.log('CANTIDAD_ACTUAL',QACT);
if(PRECIO){const pv=p.locator('xpath=//*[normalize-space(text())="Precio de venta"]/following::input[1]').first();await pv.click({clickCount:3});await pv.fill(UNIT?(CANT?String(Math.round(+PRECIO/+CANT)):PRECIO):((+QACT>1)?String(Math.round(+PRECIO/+QACT)):PRECIO));/* «Precio de venta» es por unidad */await pv.press('Tab');await p.waitForTimeout(2500)}
let sinCambio=false;
if(TRANS==='BARATA'){ // la más barata entre Envía e Interrapidísimo (cliente sin historial, a domicilio)
  const txt=await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' '));
  const precio=n=>{const m=txt.match(new RegExp(n+'\\s*\\$\\s*([\\d.]+)','i'));return m?+m[1].replace(/\./g,''):0};
  const op=[['Envia',precio('Envia')],['Interrapidisimo',precio('Interrapidisimo')]].filter(x=>x[1]>0).sort((a,b)=>a[1]-b[1]);
  console.log('COTIZA',JSON.stringify(op));
  const actual=(txt.match(/Seleccione una transportadora:.*?/)||[''])[0];
  if(!op.length){console.log('NO_GUARDO sin cotización');}
  else{const dc=process.argv[6]||'';if(dc&&op[0][0].toUpperCase()===dc.toUpperCase()){sinCambio=true;console.log('SIN_CAMBIO ya va por la más barata',op[0][0])}
    else{await p.locator(`xpath=//*[normalize-space(text())="${op[0][0]}"]`).first().click();await p.waitForTimeout(3000)}}
}else if(TRANS){await p.locator(`xpath=//*[normalize-space(text())="${TRANS}"]`).first().click();await p.waitForTimeout(3000)}
await p.screenshot({path:'/tmp/dropi/e3.png'});
const resumen=await p.evaluate(()=>(document.body.innerText.split('Resumen de la orden:')[1]||''));console.log('RESUMEN',resumen.replace(/\n+/g,' | ').slice(0,400));
const rz=resumen.replace(/\n+/g," | ").replace(/\s*\|\s*/g," | ");const fl=(rz.match(/Precio de env[ií]o:\D*([\d.]+)/)||[])[1];const tot=(rz.match(/Total a recaudar:\D*([\d.]+)/)||[])[1];const nfl=fl?+fl.replace(/\./g,''):0,ntot=tot?+tot.replace(/\./g,''):0;console.log('CHEQUEO flete',nfl,'total',ntot);
let tope=30000,s_dd=false;try{const dd=JSON.parse(require('fs').readFileSync('/tmp/dropi/detalle.json')).find(o=>String(o.id)===String(ID));if(dd){s_dd=true;const P=dd.items.map(i=>(i.pres||'').toUpperCase());const L=dd.items.reduce((a,i)=>a+i.q*(/2 LITROS/i.test(i.pres||'')?2:/LITRO/i.test(i.pres||'')?1:0),0);if(P.some(x=>/POMA/.test(x)))tope=70000;else if(P.some(x=>/GAL[OÓ]N/.test(x)))tope=35000;else if(L===1)tope=25000;else if(L===2)tope=29000}}catch(e){}/* Ronald 22-11: 1 L 25.000, 2 L 29.000, galón 35.000 */if(!s_dd&&PRECIO){const t=+PRECIO;if([899900,995000].includes(t))tope=70000;else if([239900,269000,479800,538000].includes(t))tope=35000;else if([149900,169000].includes(t))tope=29000;else if([99000].includes(t))tope=25000}tope=(tope===70000?70000:tope===35000?37000:Math.round(tope*1.15));/* Ronald 26-11: flete hasta 15 % sobre el tope */let ok=nfl>0&&nfl<=tope;const ESP=PRECIO?(UNIT&&!CANT?(+PRECIO)*Math.max(1,+QACT||1):+PRECIO):0;if(PRECIO&&ntot!==ESP){ok=false;console.log('NO_GUARDO el total no quedó igual al esperado',ntot,ESP)}/* 30-11: el total SIEMPRE debe quedar exacto */if(CANT&&PRECIO&&ntot!==+PRECIO){ok=false;console.log('NO_GUARDO el total no quedó igual al del chat',ntot,PRECIO)}if(!ok){console.log('NO_GUARDO flete o total fuera de regla');}
if(GUARDAR&&ok&&!sinCambio){await p.locator('button:has-text("Actualizar Orden")').last().click();await p.waitForTimeout(2500);await p.getByRole('button',{name:'Actualizar',exact:true}).last().click();await p.waitForTimeout(15000);await p.screenshot({path:'/tmp/dropi/e4.png'});console.log('TRAS GUARDAR',(await p.evaluate(()=>document.body.innerText)).replace(/\n+/g,' | ').slice(0,600))}
apis.forEach(a=>console.log('API',a));await b.close()})();
