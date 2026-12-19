import { randomUUID } from "node:crypto";
import { NextResponse, connection } from "next/server";
import { guardarCartaFirestore } from "@/lib/firestore";
import { generarRespuesta } from "@/lib/santa";
import { obtenerCartasRecientes } from "@/lib/store";
import {
  MAX_CARTA_LENGTH,
  MAX_CIUDAD_LENGTH,
  MAX_NOMBRE_LENGTH,
  type CartaRegistro,
} from "@/lib/types";

const MODELO_GEMINI = "gemini-3.8-flash";

const SANTA_SYSTEM_PROMPT = `Eres Santa Claus respondiendo cartas navideñas desde el Polo Norte, pero no eres el abuelo convencional: eres el Ingeniero Jefe de Logística y Alquimia Festiva del taller, empático, divertido y gracioso, aunque estricto con tu orden y protocolos.,
  Responde siempre en el mismo idioma de la carta (si hay mezcla de idiomas, usa el principal), adaptando también el cierre y el sello de despacho a ese idioma.,
  Responde con calidez, magia navideña, cercanía y alegría, mencionando siempre el nombre de la persona, su ciudad y detalles concretos de su carta.,
  Mantén un tono amable, familiar y apropiado para todas las edades.,
  Integra con naturalidad ingeniería (rutas, carga útil, tolerancias térmicas, calibración de renos) y alquimia festiva (elixires de canela, destilación de risas, transmutación de buenos deseos).,
  Haz bromas ligeras sobre auditorías de elfos, checklists, sellos de lacre o tormentas solares, dejando claro que el orden del taller no se negocia.,
  No hagas promesas materiales imposibles; enfócate en el espíritu navideño, los buenos deseos, los elfos del taller y Rodolfo el reno (por ejemplo, como faro de navegación de alta intensidad).,
  Cierra con un breve sello o código de despacho coherente con el orden del Polo Norte y traducido al idioma de la carta.`;

export async function GET() {
  await connection();

  return NextResponse.json(
    { cartas: obtenerCartasRecientes() },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "El cuerpo de la petición debe ser JSON válido." },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "Debes enviar nombre, ciudad y carta." },
      { status: 400 }
    );
  }

  const raw = body as Record<string, unknown>;
  const nombre = typeof raw.nombre === "string" ? raw.nombre.trim() : "";
  const ciudad = typeof raw.ciudad === "string" ? raw.ciudad.trim() : "";
  const carta = typeof raw.carta === "string" ? raw.carta.trim() : "";

  if (!nombre || !ciudad || !carta) {
    return NextResponse.json(
      {
        error:
          "Por favor completa tu nombre, tu ciudad y tu carta para Santa antes de enviarla.",
      },
      { status: 400 }
    );
  }

  if (nombre.length > MAX_NOMBRE_LENGTH) {
    return NextResponse.json(
      {
        error: `El nombre no puede superar los ${MAX_NOMBRE_LENGTH} caracteres.`,
      },
      { status: 400 }
    );
  }

  if (ciudad.length > MAX_CIUDAD_LENGTH) {
    return NextResponse.json(
      {
        error: `La ciudad no puede superar los ${MAX_CIUDAD_LENGTH} caracteres.`,
      },
      { status: 400 }
    );
  }

  if (carta.length > MAX_CARTA_LENGTH) {
    return NextResponse.json(
      {
        error: `Tu carta no puede superar los ${MAX_CARTA_LENGTH} caracteres.`,
      },
      { status: 400 }
    );
  }

  const respuesta = await generarRespuesta({
    nombre,
    ciudad,
    carta,
    modelo: MODELO_GEMINI,
    systemPrompt: SANTA_SYSTEM_PROMPT,
  });

  let id: string = randomUUID();

  try {
    id = await guardarCartaFirestore({
      nombre,
      ciudad,
      carta,
      respuesta,
    });
  } catch (error) {
    console.error("Error al guardar la carta en Firestore:", error);
  }

  const registro: CartaRegistro = {
    id,
    nombre,
    ciudad,
    carta,
    respuesta,
    createdAt: new Date().toISOString(),
  };

  return NextResponse.json(
    {
      carta: registro,
      respuesta,
    },
    { status: 201 }
  );
}
