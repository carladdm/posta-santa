import { NextResponse, connection } from "next/server";
import { obtenerCartasFirestore } from "@/lib/firestore";

export async function GET() {
  await connection();

  try {
    const cartas = await obtenerCartasFirestore(20);
    return NextResponse.json(
      { cartas },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error("Error al obtener las cartas recientes desde Firestore:", error);
    return NextResponse.json(
      { error: "No se pudieron obtener las cartas recientes." },
      {
        status: 500,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }
}
