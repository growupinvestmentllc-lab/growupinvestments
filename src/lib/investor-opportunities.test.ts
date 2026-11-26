import { test } from "node:test";
import { deepStrictEqual, strictEqual, ok } from "node:assert";
import { groupedInvestorOpportunities, investorUpcomingProjects, IGNACIO_USER_ID } from "./investor-opportunities";

test("329 se agrega como casa por empezar solo para Ignacio, sin valores financieros", () => {
  const rows = investorUpcomingProjects(IGNACIO_USER_ID);
  strictEqual(rows.length, 1);
  const row = rows[0];
  ok(row);
  strictEqual(row.address, "329 NE 13th St");
  strictEqual(row.status, "Por empezar");
  deepStrictEqual(Object.keys(row).sort(), ["address", "id", "image", "location", "model", "sqft_living", "sqft_total", "status"]);
  strictEqual(row.sqft_living, "1715");
  strictEqual(row.sqft_total, "2317");
});
test("La casa por empezar no se agrega a otros inversores", () => {
  deepStrictEqual(investorUpcomingProjects("otro-inversor"), []);
  deepStrictEqual(investorUpcomingProjects(undefined), []);
});

test("Ignacio ve las cuatro casas terminadas solicitadas", () => {
  deepStrictEqual(groupedInvestorOpportunities(IGNACIO_USER_ID)[0].items.map((o) => o.title), ["448 Rajah St", "2130 NE 26th St", "2812 NW 27th Ave", "14 Trout Way"]);
});
test("Las cuatro casas con contrato permanecen juntas", () => {
  deepStrictEqual(groupedInvestorOpportunities(IGNACIO_USER_ID)[1].items.map((o) => o.title), ["472 Rajah St", "2725 Embers Pkwy W", "477 Rayford St", "11224 & 11226 Kimberly Ave"]);
});
test("Los lotes permisados son 329 y 35 SW", () => {
  deepStrictEqual(groupedInvestorOpportunities(IGNACIO_USER_ID)[2].items.map((o) => o.title), ["329 NE 13th St", "35 SW 19th Ct"]);
});
test("Los lotes sin permisología son 3604 y 715", () => {
  deepStrictEqual(groupedInvestorOpportunities(IGNACIO_USER_ID)[3].items.map((o) => o.title), ["3604 74th St W", "715 Little Rock St E"]);
});
test("Las doce oportunidades tienen foto y no se duplican", () => {
  const rows = groupedInvestorOpportunities(IGNACIO_USER_ID).flatMap((g) => g.items);
  strictEqual(new Set(rows.map((o) => o.id)).size, 12);
  for (const row of rows) ok(row.image_url || row.gallery?.length);
});
test("El catálogo solicitado no reemplaza las oportunidades de otros inversores", () => {
  deepStrictEqual(groupedInvestorOpportunities("otro-inversor"), []);
  deepStrictEqual(groupedInvestorOpportunities(undefined), []);
});