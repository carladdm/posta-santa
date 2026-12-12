import { randomUUID } from "node:crypto";
import { NextResponse, connection } from "next/server";
import { generarRespuesta } from "@/lib/santa";
import { agregarCarta, obtenerCartasRecientes } from "@/lib/store";
import {
  MAX_CARTA_LENGTH,
  MAX_CIUDAD_LENGTH,
  MAX_NOMBRE_LENGTH,
  type CartaRegistro,
} from "@/lib/types";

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

  const respuesta = await generarRespuesta({ nombre, ciudad, carta });

  const registro: CartaRegistro = {
    id: randomUUID(),
    nombre,
    ciudad,
    carta,
    respuesta,
    creadaEn: new Date().toISOString(),
  };

  agregarCarta(registro);

  return NextResponse.json(
    {
      carta: registro,
      respuesta,
    },
    { status: 201 }
  );
}
