import type { CartaInput, RespuestaSanta } from "./types";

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

/**
 * Genera la respuesta postal de Santa Claus a partir de los datos de la carta.
 *
 * Punto de extensión futuro: reemplaza el cuerpo de esta función por una llamada
 * a un modelo de IA (p. ej. Gemini API) manteniendo la misma firma y tipo de retorno.
 */
export async function generarRespuesta({
  nombre,
  ciudad,
  carta,
}: CartaInput): Promise<RespuestaSanta> {
  const nombreLimpio = nombre.trim();
  const ciudadLimpia = ciudad.trim();
  const cartaLimpia = carta.trim();

  const ctx: PlantillaContexto = {
    nombre: nombreLimpio,
    ciudad: ciudadLimpia,
    notaPersonal: obtenerNotaPersonal(cartaLimpia),
  };

  const plantilla =
    PLANTILLAS_SANTA[
      seleccionarIndicePlantilla(nombreLimpio, ciudadLimpia, cartaLimpia)
    ];

  const saludo = plantilla.saludo(ctx);
  const cuerpo = plantilla.cuerpo(ctx);
  const despedida = plantilla.despedida(ctx);
  const posdata = plantilla.posdata(ctx);
  const fecha = formatearFechaNavidena();
  const mensajeCompleto = `${saludo}\n\n${cuerpo}\n\n${despedida}\nSanta Claus\n\n${posdata}`;

  return {
    saludo,
    cuerpo,
    despedida,
    posdata,
    sello: plantilla.sello,
    fecha,
    mensajeCompleto,
  };
}
