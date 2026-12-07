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
