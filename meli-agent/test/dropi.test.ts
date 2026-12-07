import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { mapDropiProducts, importDropiFile } from "../src/catalog/dropi.ts";

test("mapea producto simple y variable de Dropi (JSON)", () => {
  const r = mapDropiProducts(
    [
      {
        id: 101, name: "Lámpara LED recargable", type: "SIMPLE", sale_price: "25.900", suggested_price: 59900,
        gallery: [{ urlS3: "products/101/a.jpg" }, { url: "https://cdn.x.com/b.jpg" }],
        warehouse_product: [{ stock: 40 }, { stock: 10 }], weight: 0.45, long: 20, width: 10, height: 8,
        user: { name: "Proveedor Uno" }, description: "<p>Luz <b>cálida</b></p>",
      },
      {
        id: 202, name: "Camiseta deportiva", type: "VARIABLE", sale_price: 18000, gallery: [{ url: "https://cdn.x.com/c.jpg" }],
        variations: [
          { id: 1, sale_price: 18000, attribute_values: [{ value: "Negro" }, { value: "M" }], warehouse_product_variation: [{ stock: 12 }] },
          { id: 2, sale_price: 18500, attribute_values: [{ value: "Azul" }, { value: "L" }], warehouse_product_variation: [{ stock: 0 }] },
        ],
      },
      { id: 303, name: "Sin fotos", sale_price: 10000, stock: 5 },
    ],
    { imageBase: "https://img.dropi.co/" },
  );
  assert.equal(r.products.length, 2);
  const lamp = r.products.find((p) => p.sku === "DROPI-101")!;
  assert.equal(lamp.unitCost, 25900);
  assert.equal(lamp.stock, 50);
  assert.equal(lamp.weightGrams, 450);
  assert.equal(lamp.dimensionsCm, "20x10x8");
  assert.deepEqual(lamp.pictures, ["https://img.dropi.co/products/101/a.jpg", "https://cdn.x.com/b.jpg"]);
  assert.equal(lamp.supplier, "Proveedor Uno");
  assert.ok(lamp.notes!.includes("Luz cálida"));
  const shirt = r.products.find((p) => p.sku === "DROPI-202-1")!;
  assert.equal(shirt.name, "Camiseta deportiva Negro M");
  assert.equal(r.skipped.length, 2); // variante sin stock + producto sin fotos
});

test("importa CSV en español con separador ;", () => {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "dropi-")), "cat.csv");
  fs.writeFileSync(f, 'ID;Nombre;Precio proveedor;Stock;Imágenes;Peso\n7;Organizador cocina;"$ 21.500";30;https://a.com/1.jpg|https://a.com/2.jpg;900\n');
  const r = importDropiFile(f);
  assert.equal(r.products.length, 1);
  assert.equal(r.products[0]!.unitCost, 21500);
  assert.equal(r.products[0]!.weightGrams, 900);
  assert.equal(r.products[0]!.pictures.length, 2);
});

test("lee el formato de texto del conector MCP de Dropi (variantes y fotos)", async () => {
  const { parseDropiMcpText } = await import("../src/catalog/dropi.ts");
  const text = `items[1]:
  - id: 619383
    sku: par c6
    name: par BOMBILLOS C6 con ventilador
    sale_price: 40000
    suggested_price: 90000
    stock: 0
    supplier_id: 115640
    categories[1]: Vehículos
    gallery[1]{urlS3}:
      "https://d39ru7awumhhs2.cloudfront.net/colombia/products/619383/C6.jpeg"
    variations[2]:
      - id: 400607
        sku: par c6 -H11
        stock: 2
        sale_price: 40000
        suggested_price: 90000
        attributes[1]{name,value}:
          socket,H11
      - id: 400608
        sku: par c6 -880
        stock: 24
        sale_price: 41000
        suggested_price: 90000
        attributes[1]{name,value}:
          socket,"880"
count: 1
currency: COP`;
  const items = parseDropiMcpText(text);
  assert.equal(items.length, 1);
  assert.equal(items[0]!.variations.length, 2);
  const r = mapDropiProducts(items);
  assert.deepEqual(r.products.map((p) => [p.sku, p.name, p.unitCost, p.stock]), [
    ["DROPI-619383-400607", "par BOMBILLOS C6 con ventilador H11", 40000, 2],
    ["DROPI-619383-400608", "par BOMBILLOS C6 con ventilador 880", 41000, 24],
  ]);
  assert.equal(r.products[0]!.pictures[0], "https://d39ru7awumhhs2.cloudfront.net/colombia/products/619383/C6.jpeg");
});

test("bloquea marcas de terceros", async () => {
  const { thirdPartyBrand } = await import("../src/pipeline/publishProduct.ts");
  const base = { sku: "x", unitCost: 1, stock: 1, condition: "new" as const, pictures: [] };
  assert.equal(thirdPartyBrand({ ...base, name: "Ep04 exosto moto pipeta akrapovic" }), "akrapovic");
  assert.equal(thirdPartyBrand({ ...base, name: "HANDLE GRIP TIPO RIZOMA" }), "rizoma");
  assert.equal(thirdPartyBrand({ ...base, name: "Exploradoras LED 6 módulos" }), null);
});
