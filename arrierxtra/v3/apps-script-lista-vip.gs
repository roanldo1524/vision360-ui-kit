// Pegar en la hoja "ARRIERXTRA · Lista VIP (registros)": Extensiones > Apps Script.
// Implementar > Nueva implementación > Aplicación web > Ejecutar como: Yo > Quién tiene acceso: Cualquier usuario.
function doPost(e) {
  var d = JSON.parse(e.postData.contents);
  var hoja = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  hoja.appendRow([new Date(), d.nombre, "'" + d.whatsapp, d.municipio, d.lista, d.origen]);
  return ContentService.createTextOutput('ok');
}
