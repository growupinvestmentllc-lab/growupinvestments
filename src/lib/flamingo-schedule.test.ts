import { test } from "node:test";
import { deepStrictEqual } from "node:assert";
import { flamingoProjectedPeriods } from "./flamingo-schedule";

test("621: HC3 proyectado corresponde a abril y mayo de 2026", () => {
  deepStrictEqual(flamingoProjectedPeriods.hc3, { start: 24315, end: 24316 });
});

test("621: HC4 proyectado corresponde a junio y julio de 2026", () => {
  deepStrictEqual(flamingoProjectedPeriods.hc4, { start: 24317, end: 24318 });
});

test("621: C.O. proyectado corresponde a agosto y septiembre de 2026", () => {
  deepStrictEqual(flamingoProjectedPeriods.co, { start: 24319, end: 24320 });
});