import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { generarRespuestaPlantilla } from "../src/lib/santa.ts";
import { normalizarTimestamp } from "../src/lib/firestore.ts";
import {
  MAX_CARTA_LENGTH,
  MAX_CIUDAD_LENGTH,
  MAX_NOMBRE_LENGTH,
} from "../src/lib/types.ts";

describe("Fallback determinista de Santa (generarRespuestaPlantilla)", () => {
  it("devuelve la misma plantilla y sello para los mismos datos de entrada", () => {
    const entrada = {
      nombre: "Sofía",
      ciudad: "Madrid",
      carta: "Gracias por la magia de la Navidad y los libros.",
    };

    const r1 = generarRespuestaPlantilla(entrada);
    const r2 = generarRespuestaPlantilla(entrada);

    assert.equal(r1.sello, r2.sello);
    assert.equal(r1.saludo, r2.saludo);
    assert.equal(r1.cuerpo, r2.cuerpo);
    assert.equal(r1.despedida, r2.despedida);
    assert.equal(r1.posdata, r2.posdata);
    assert.equal(r1.mensajeCompleto, r2.mensajeCompleto);
    assert.ok(r1.cuerpo.includes("Sofía") || r1.saludo.includes("Sofía"));
    assert.ok(r1.cuerpo.includes("Madrid"));
  });

  it("adapta la nota personal según la temática de la carta", () => {
    const familia = generarRespuestaPlantilla({
      nombre: "Mateo",
      ciudad: "Bogotá",
      carta: "Deseo mucha salud y paz para mi familia.",
    });

    assert.match(familia.cuerpo, /bienestar y el cariño/i);
  });
});

describe("Normalización de contrato de cartas (createdAt y límites)", () => {
  it("normaliza Date, string ISO y valores desconocidos en createdAt", () => {
    const fecha = new Date("2026-12-20T12:34:56.000Z");
    assert.equal(normalizarTimestamp(fecha), "2026-12-20T12:34:56.000Z");
    assert.equal(
      normalizarTimestamp("2026-12-20T10:00:00.000Z"),
      "2026-12-20T10:00:00.000Z"
    );
    assert.equal(normalizarTimestamp(null), new Date(0).toISOString());
    assert.equal(normalizarTimestamp(123), new Date(0).toISOString());
  });

  it("mantiene las constantes de validación del contrato", () => {
    assert.equal(MAX_NOMBRE_LENGTH, 80);
    assert.equal(MAX_CIUDAD_LENGTH, 80);
    assert.equal(MAX_CARTA_LENGTH, 500);
  });
});
