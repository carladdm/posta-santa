export const MAX_NOMBRE_LENGTH = 80;
export const MAX_CIUDAD_LENGTH = 80;
export const MAX_CARTA_LENGTH = 500;

export interface CartaInput {
  nombre: string;
  ciudad: string;
  carta: string;
}

export interface RespuestaSanta {
  saludo: string;
  cuerpo: string;
  despedida: string;
  posdata: string;
  sello: string;
  fecha: string;
  mensajeCompleto: string;
}

export interface CartaRegistro {
  id: string;
  nombre: string;
  ciudad: string;
  carta: string;
  respuesta: RespuestaSanta;
  creadaEn: string;
}
