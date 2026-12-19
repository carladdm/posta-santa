import type { CartaRegistro } from "./types";

const MAX_CARTAS_EN_MEMORIA = 50;

const globalStore = globalThis as typeof globalThis & {
  __postaSantaCartas?: CartaRegistro[];
};

function getCartasStore(): CartaRegistro[] {
  if (!globalStore.__postaSantaCartas) {
    globalStore.__postaSantaCartas = [];
  }
  return globalStore.__postaSantaCartas;
}

export function agregarCarta(registro: CartaRegistro): CartaRegistro {
  const cartas = getCartasStore();
  cartas.unshift(registro);

  if (cartas.length > MAX_CARTAS_EN_MEMORIA) {
    cartas.length = MAX_CARTAS_EN_MEMORIA;
  }

  return registro;
}

export function obtenerCartasRecientes(limite = 20): CartaRegistro[] {
  return getCartasStore().slice(0, limite);
}
