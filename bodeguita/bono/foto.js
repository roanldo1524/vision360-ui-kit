// Uso: node foto.js "<valor>" "<producto>" "<hasta o vacío>" salida.jpg
const {chromium}=require('playwright');(async()=>{const [v,p,h,out]=process.argv.slice(2);const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1024,height:1280}});
await pg.goto('file://'+__dirname+'/plantilla.html?'+new URLSearchParams({v,p,h}).toString());await pg.waitForTimeout(1500);await pg.screenshot({path:out,type:'jpeg',quality:70});await b.close()})();
