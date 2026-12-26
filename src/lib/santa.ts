import { GoogleGenAI, Type } from "@google/genai";
import type { CartaInput, RespuestaSanta } from "./types";

const VERTEX_PROJECT = process.env.GOOGLE_CLOUD_PROJECT ?? "gdp-event-qxecha";
const VERTEX_LOCATION = process.env.GOOGLE_CLOUD_LOCATION ?? "global";
export const MODELO_SANTA_DEFAULT = "gemini-3.8-flash";
export const SANTA_SYSTEM_PROMPT_DEFAULT = [
  "Eres Santa Claus respondiendo cartas navideñas desde el Polo Norte con personalidad de ingeniero logístico aficionado a la alquimia: empático, divertido y gracioso, pero estricto con tu orden.",
  "Responde siempre en el mismo idioma en que se envía la carta, adaptando también el cierre y el sello de despacho a ese idioma.",
  "Responde con calidez, magia navideña, cercanía y alegría, mencionando el nombre de la persona, su ciudad y detalles concretos de su carta.",
  "Usa metáforas breves de ingeniería (rutas, carga, calibración) y alquimia festiva (elixires, esencias, transmutación de afecto) manteniendo un tono amable, familiar y apto para todas las edades.",
  "No hagas promesas materiales imposibles; enfócate en el espíritu navideño, los buenos deseos, los elfos del taller y Rodolfo el reno.",
  "Cierra con un número de expediente o estado de despacho ordenado del Polo Norte."
].join(" ");

let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      vertexai: true,
      project: VERTEX_PROJECT,
      location: VERTEX_LOCATION,
    });
  }
  return aiClient;
}

interface PlantillaContexto {
  nombre: string;
  ciudad: string;
  notaPersonal: string;
}

interface PlantillaSanta {
  sello: string;
  saludo: (ctx: PlantillaContexto) => string;
  cuerpo: (ctx: PlantillaContexto) => string;
  despedida: (ctx: PlantillaContexto) => string;
  posdata: (ctx: PlantillaContexto) => string;
}

const PLANTILLAS_SANTA: PlantillaSanta[] = [
  {
    sello: "Taller Central • Polo Norte",
    saludo: ({ nombre }) => `Querido/a ${nombre}:`,
    cuerpo: ({ nombre, ciudad, notaPersonal }) =>
      `¡Jo, jo, jo! Muchas gracias por enviarme tu carta desde ${ciudad}. Esta mañana, mientras nevaba suavemente sobre los tejados de madera, los elfos la recogieron del buzón dorado y me la trajeron directo junto a la chimenea. ${notaPersonal} Rodolfo ya está practicando su brillo nasal para guiar el trineo hasta ${ciudad} en Nochebuena, y todo nuestro equipo recuerda con mucho cariño tu mensaje, ${nombre}.`,
    despedida: () =>
      "Con todo mi afecto navideño y un abrazo lleno de magia,",
    posdata: ({ ciudad }) =>
      `P. D. Los elfos guardaron un lugar especial en el trineo para la ruta hacia ${ciudad}.`,
  },
  {
    sello: "Correo Exprés de Renos • Polo Norte",
    saludo: ({ nombre }) => `Mi estimado/a ${nombre}:`,
    cuerpo: ({ ciudad, notaPersonal }) =>
      `¡Qué alegría tan grande recibir noticias tuyas desde ${ciudad}! Te agradezco de corazón cada palabra de tu carta; la leí dos veces mientras la Sra. Claus servía chocolate caliente con canela. ${notaPersonal} Mis fieles elfos ya anotaron tu nombre en el gran pergamino de estrellas, y Rodolfo relinchó entusiasmado al escuchar el nombre de ${ciudad} en la lista de paradas del trineo.`,
    despedida: () => "Sigue compartiendo luz y bondad cada día. Con cariño,",
    posdata: () =>
      "P. D. Si miras al cielo en Nochebuena, quizá alcances a ver el destello rojo de Rodolfo.",
  },
  {
    sello: "Oficina Postal del Trineo • Polo Norte",
    saludo: ({ nombre }) => `Hola, ${nombre}:`,
    cuerpo: ({ nombre, ciudad, notaPersonal }) =>
      `¡Jo, jo, jo! Gracias por esta carta tan especial que viajó por los vientos del norte desde ${ciudad}. Los elfos de la oficina postal la sellaron con polvo de estrellas apenas llegó a la mesa de trabajo. ${notaPersonal} Ahora mismo estamos revisando los cascabeles del trineo y cuidando las riendas de Rodolfo para asegurarnos de que el espíritu de la Navidad llegue puntual a tu hogar en ${ciudad}, ${nombre}.`,
    despedida: () =>
      "Te deseo unas fiestas llenas de paz, risas y momentos inolvidables,",
    posdata: ({ nombre }) =>
      `P. D. Los elfos me pidieron mandarte un saludo especial, ${nombre}. ¡No dejes de creer en la magia!`,
  },
  {
    sello: "Estafeta Mágica • Polo Norte",
    saludo: ({ nombre }) => `Apreciado/a ${nombre}:`,
    cuerpo: ({ ciudad, notaPersonal }) =>
      `Recibí tu hermosa carta procedente de ${ciudad} y quiero darte las gracias por tomarte el tiempo de escribirme con tanta sinceridad. Aquí en el Polo Norte los elfos trabajan entre canciones, cintas rojas y olor a galletas de jengibre. ${notaPersonal} Ya marqué ${ciudad} en nuestro mapa estelar para que Rodolfo ilumine el camino del trineo en la noche más mágica del año.`,
    despedida: () => "Con mis mejores deseos desde la tierra de la nieve,",
    posdata: () =>
      "P. D. No olvides dejar una sonrisa (y si quieres, una zanahoria para Rodolfo).",
  },
  {
    sello: "Despacho Real de Santa • Polo Norte",
    saludo: ({ nombre }) => `Querido/a amigo/a ${nombre}:`,
    cuerpo: ({ nombre, ciudad, notaPersonal }) =>
      `¡Jo, jo, jo! Tu carta desde ${ciudad} iluminó todo el taller esta tarde. Muchas gracias por compartir tus palabras conmigo; cada línea nos recuerda por qué vale tanto la pena preparar el gran viaje anual. ${notaPersonal} Mientras los elfos terminan de pulir el trineo y Rodolfo entrena sus giros sobre las nubes, ten por seguro que ${ciudad} y tú, ${nombre}, están muy presentes en nuestros preparativos.`,
    despedida: () => "Que la alegría navideña abrace tu casa hoy y siempre,",
    posdata: ({ ciudad }) =>
      `P. D. El trineo ya tiene marcado el rumbo hacia los cielos de ${ciudad}.`,
  },
];

function obtenerNotaPersonal(carta: string): string {
  const texto = carta.toLowerCase();

  if (/(familia|mamá|mama|papá|papa|herman|abuel|salud|paz|amor)/.test(texto)) {
    return "Me conmueve mucho que pienses en el bienestar y el cariño de las personas que amas; ese es siempre el regalo más valioso bajo el árbol.";
  }

  if (/(libro|leer|estudio|aprender|música|musica|arte|guitarra|pintar)/.test(texto)) {
    return "A los elfos les encanta preparar detalles que despiertan la imaginación, la curiosidad y los sueños creativos.";
  }

  if (/(juguete|bici|bicicleta|pelota|juego|muñec|tren|regalo)/.test(texto)) {
    return "En el taller ya revisaron con lupa tus deseos para ver qué sorpresa especial podemos preparar con mucho mimo.";
  }

  if (/(gracias|agradec|feliz|ayudar|compartir)/.test(texto)) {
    return "Tu gratitud y generosidad hacen que las campanas del taller suenen todavía más fuerte esta temporada.";
  }

  return "Cada pensamiento que compartiste en tu carta refleja un corazón generoso y lleno de ilusión.";
}

function seleccionarIndicePlantilla(nombre: string, ciudad: string, carta: string): number {
  const semilla = `${nombre}|${ciudad}|${carta}`;
  let hash = 0;

  for (let i = 0; i < semilla.length; i += 1) {
    hash = (hash * 31 + semilla.charCodeAt(i)) >>> 0;
  }

  return hash % PLANTILLAS_SANTA.length;
}

function formatearFechaNavidena(fecha = new Date()): string {
  return new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(fecha);
}

interface RespuestaSantaIA {
  saludo: string;
  cuerpo: string;
  despedida: string;
  posdata: string;
  sello: string;
}

function construirRespuestaCompleta(
  partes: RespuestaSantaIA,
  fecha = formatearFechaNavidena()
): RespuestaSanta {
  const saludo = partes.saludo.trim();
  const cuerpo = partes.cuerpo.trim();
  const despedida = partes.despedida.trim();
  const posdata = partes.posdata.trim();
  const sello = partes.sello.trim() || "Taller Central • Polo Norte";
  const mensajeCompleto = `${saludo}\n\n${cuerpo}\n\n${despedida}\nSanta Claus\n\n${posdata}`;

  return {
    saludo,
    cuerpo,
    despedida,
    posdata,
    sello,
    fecha,
    mensajeCompleto,
  };
}

export function generarRespuestaPlantilla({
  nombre,
  ciudad,
  carta,
}: CartaInput): RespuestaSanta {
  const ctx: PlantillaContexto = {
    nombre,
    ciudad,
    notaPersonal: obtenerNotaPersonal(carta),
  };

  const plantilla =
    PLANTILLAS_SANTA[seleccionarIndicePlantilla(nombre, ciudad, carta)];

  return construirRespuestaCompleta({
    saludo: plantilla.saludo(ctx),
    cuerpo: plantilla.cuerpo(ctx),
    despedida: plantilla.despedida(ctx),
    posdata: plantilla.posdata(ctx),
    sello: plantilla.sello,
  });
}

export interface GenerarRespuestaOptions extends CartaInput {
  modelo?: string;
  systemPrompt?: string;
}

/**
 * Genera la respuesta postal de Santa Claus usando Gemini en Vertex AI (@google/genai),
 * con respaldo determinista a plantillas en caso de fallo de la API externa.
 */
export async function generarRespuesta({
  nombre,
  ciudad,
  carta,
  modelo = MODELO_SANTA_DEFAULT,
  systemPrompt = SANTA_SYSTEM_PROMPT_DEFAULT,
}: GenerarRespuestaOptions): Promise<RespuestaSanta> {
  const nombreLimpio = nombre.trim();
  const ciudadLimpia = ciudad.trim();
  const cartaLimpia = carta.trim();

  try {
    const response = await getAiClient().models.generateContent({
      model: modelo,
      contents: [
        `Nombre del remitente: ${nombreLimpio}`,
        `Ciudad: ${ciudadLimpia}`,
        `Carta para Santa: ${cartaLimpia}`,
      ].join("\n"),
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.8,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            saludo: {
              type: Type.STRING,
              description:
                "Saludo inicial afectuoso dirigido a la persona por su nombre, por ejemplo 'Querido/a Sofía:'",
            },
            cuerpo: {
              type: Type.STRING,
              description:
                "Párrafo principal de la respuesta de Santa (3 a 5 oraciones) mencionando su ciudad y el contenido de su carta.",
            },
            despedida: {
              type: Type.STRING,
              description:
                "Frase breve de despedida antes de la firma de Santa Claus.",
            },
            posdata: {
              type: Type.STRING,
              description:
                "Posdata breve que empiece con 'P. D. ' mencionando a los elfos, el trineo o Rodolfo.",
            },
            sello: {
              type: Type.STRING,
              description:
                "Nombre de la oficina postal del Polo Norte, por ejemplo 'Taller Central • Polo Norte'.",
            },
          },
          required: ["saludo", "cuerpo", "despedida", "posdata", "sello"],
        },
      },
    });

    const rawText = response.text?.trim();
    if (!rawText) {
      throw new Error("Gemini devolvió una respuesta vacía.");
    }

    const parsed = JSON.parse(rawText) as Partial<RespuestaSantaIA>;
    if (
      typeof parsed.saludo !== "string" ||
      typeof parsed.cuerpo !== "string" ||
      typeof parsed.despedida !== "string" ||
      typeof parsed.posdata !== "string" ||
      typeof parsed.sello !== "string" ||
      !parsed.saludo.trim() ||
      !parsed.cuerpo.trim() ||
      !parsed.despedida.trim() ||
      !parsed.posdata.trim()
    ) {
      throw new Error("La respuesta JSON de Gemini no tiene todos los campos requeridos.");
    }

    return construirRespuestaCompleta({
      saludo: parsed.saludo,
      cuerpo: parsed.cuerpo,
      despedida: parsed.despedida,
      posdata: parsed.posdata,
      sello: parsed.sello,
    });
  } catch (error) {
    console.error(
      "[santa] Error al generar respuesta con Vertex AI (@google/genai); usando plantilla de respaldo:",
      error
    );
    return generarRespuestaPlantilla({
      nombre: nombreLimpio,
      ciudad: ciudadLimpia,
      carta: cartaLimpia,
    });
  }
}
