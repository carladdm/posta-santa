import { FieldValue, Firestore, Timestamp } from "@google-cloud/firestore";
import type { CartaRegistro, RespuestaSanta } from "./types";

const COLLECTION_CARTAS = "cartas";

const globalFirestore = globalThis as typeof globalThis & {
  __postaSantaFirestore?: Firestore;
};

/**
 * Devuelve una instancia singleton de Firestore usando Application Default Credentials (ADC).
 * Solo debe ejecutarse en el servidor.
 */
function getFirestore(): Firestore {
  if (!globalFirestore.__postaSantaFirestore) {
    globalFirestore.__postaSantaFirestore = new Firestore();
  }
  return globalFirestore.__postaSantaFirestore;
}

export interface GuardarCartaParams {
  nombre: string;
  ciudad: string;
  carta: string;
  respuesta: RespuestaSanta;
}

/**
 * Guarda una carta y la respuesta de Santa en la colección `cartas` con timestamp del servidor.
 */
export async function guardarCartaFirestore({
  nombre,
  ciudad,
  carta,
  respuesta,
}: GuardarCartaParams): Promise<string> {
  const docRef = await getFirestore()
    .collection(COLLECTION_CARTAS)
    .add({
      nombre,
      ciudad,
      carta,
      respuesta,
      createdAt: FieldValue.serverTimestamp(),
    });

  return docRef.id;
}

export function normalizarTimestamp(valor: unknown): string {
  if (valor instanceof Timestamp) {
    return valor.toDate().toISOString();
  }
  if (typeof valor === "string") {
    return valor;
  }
  if (valor instanceof Date) {
    return valor.toISOString();
  }
  return new Date(0).toISOString();
}

/**
 * Obtiene las cartas más recientes ordenadas por `createdAt` descendente,
 * proyectando únicamente los campos públicos necesarios.
 */
export async function obtenerCartasFirestore(
  limite = 20
): Promise<CartaRegistro[]> {
  const snapshot = await getFirestore()
    .collection(COLLECTION_CARTAS)
    .orderBy("createdAt", "desc")
    .limit(limite)
    .select("nombre", "ciudad", "carta", "respuesta", "createdAt")
    .get();

  return snapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      nombre: typeof data.nombre === "string" ? data.nombre : "",
      ciudad: typeof data.ciudad === "string" ? data.ciudad : "",
      carta: typeof data.carta === "string" ? data.carta : "",
      respuesta: data.respuesta as RespuestaSanta,
      createdAt: normalizarTimestamp(data.createdAt),
    };
  });
}
