# SPEC — La Correspondencia de Santa (`posta-santa`)

Documentación técnica y funcional de la aplicación **La Correspondencia de Santa** (*Oficina Postal del Polo Norte*).

---

## 1. Objetivo

Ofrecer una experiencia web festiva en español donde cualquier persona pueda escribir y enviar una carta navideña dirigida a Santa Claus (indicando su nombre, ciudad y mensaje) y recibir al instante una postal de respuesta personalizada y sellada desde el Polo Norte, además de poder consultar las cartas enviadas recientemente en el buzón compartido.

---

## 2. Stack técnico

- **Framework:** Next.js `16.5.1` (App Router, `output: "standalone"`, `cacheComponents: true`, `partialPrefetching: true`, Turbopack).
- **UI y librería:** React `19.3.1` y React DOM `19.3.1`.
- **Lenguaje:** TypeScript (`^5`).
- **Estilos y tipografía:**
  - Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`).
  - CSS personalizado en `src/app/globals.css` (borde estilo correo aéreo `.airmail-border` y tokens de fuentes).
  - Fuentes de Google mediante `next/font/google`: `Fraunces` (serif) y `Plus_Jakarta_Sans` (sans).
- **Backend / API:** Route Handlers de Next.js (`src/app/api/carta/route.ts`) usando `node:crypto` (`randomUUID`) y `next/server` (`NextResponse`, `connection`).
- **Calidad de código:** ESLint `^10` con `eslint-config-next` `16.5.1`.
- **Contenedor y despliegue:** Docker multi-stage sobre `node:22-alpine` (`Dockerfile`) escuchando en `0.0.0.0:8080`, listo para Google Cloud Run (`.gcloudignore`).

---

## 3. Funcionalidades

La interfaz principal (`src/app/page.tsx`) renderiza un encabezado institucional de la *Oficina Postal del Polo Norte* y el componente interactivo `CorrespondenciaApp`, dividido en dos paneles:

### 3.1 Formulario de carta (`Escribe tu carta`)
Implementado en `src/components/CorrespondenciaApp.tsx`:
- **Campos requeridos:**
  - **Tu nombre** (`nombre`): máximo `80` caracteres (`MAX_NOMBRE_LENGTH`).
  - **Tu ciudad** (`ciudad`): máximo `80` caracteres (`MAX_CIUDAD_LENGTH`).
  - **Tu carta para Santa** (`carta`): máximo `500` caracteres (`MAX_CARTA_LENGTH`), con contador en tiempo real (`caracteresUsados / 500`) que cambia a color rojo al llegar a `450` o más caracteres.
- **Sugerencias rápidas:** 4 frases predefinidas (`SUGERENCIAS_RAPIDAS`) que permiten rellenar o complementar el texto de la carta con un clic, evitando duplicados y respetando el límite de `500` caracteres.
- **Validación y envío:**
  - Valida en cliente y en el servidor (`POST /api/carta`) que los tres campos existan tras aplicar `.trim()` y no superen sus longitudes máximas.
  - Muestra estado de envío (`Enviando al Polo Norte...`), mensajes de error accesibles (`role="alert"`) y al recibir respuesta exitosa selecciona la nueva postal, la agrega al inicio de la lista reciente y limpia el campo `carta`.

### 3.2 Postal de Santa (`Postal de Santa`)
Implementado en `src/components/PostalSanta.tsx`:
- **Estados visuales:**
  1. **Enviando (`enviando = true`):** muestra un estado animado (`role="status"`, `aria-live="polite"`) indicando que los elfos están entregando la carta.
  2. **Sin carta activa:** muestra un estado vacío invitando a escribir una carta en el panel izquierdo.
  3. **Postal generada:** tarjeta con borde de correo aéreo (`.airmail-border`) que muestra:
     - Encabezado *Correo Oficial del Polo Norte* con destinatario (`nombre` y `ciudad`).
     - Sello postal con emblema `NP`, nombre del taller/oficina (`respuesta.sello`) y fecha formateada en `es-ES` (`respuesta.fecha`).
     - Cuerpo de la carta: `saludo`, `cuerpo`, `despedida`, firma `Santa Claus` y bloque destacado con `posdata`.

### 3.3 Cartas recientes (`Cartas recientes`)
Implementado en `src/components/CorrespondenciaApp.tsx`, `src/app/api/carta/route.ts` y `src/lib/store.ts`:
- **Carga inicial:** al montar el cliente consulta `GET /api/carta` con `cache: "no-store"`.
- **Pestaña dedicada:** muestra el contador total de cartas cargadas en una insignia junto al título de la pestaña.
- **Listado:** muestra cada carta con `nombre`, `ciudad`, fecha/hora local formateada en `es-ES` (`creadaEn`), un extracto de hasta 3 líneas (`line-clamp-3`) y el botón **Ver postal de Santa**, que activa esa carta y cambia automáticamente a la pestaña de la postal.
- **Límite del endpoint:** `GET /api/carta` devuelve hasta `20` cartas recientes (`obtenerCartasRecientes(limite = 20)`), ordenadas de la más nueva a la más antigua.

---

## 4. Estructura de archivos

```text
posta-santa/
├── .dockerignore                     # Exclusiones para el contexto de build Docker
├── .gcloudignore                     # Exclusiones al subir código fuente con gcloud
├── .gitignore                        # Exclusiones de control de versiones
├── AGENTS.md                         # Recordatorios/reglas internas de Next.js para agentes
├── Dockerfile                        # Imagen multi-stage (deps -> builder -> runner standalone)
├── README.md                         # Guía base generada por create-next-app
├── SPEC.md                           # Especificación técnica y funcional (este archivo)
├── eslint.config.mjs                 # Configuración de ESLint
├── next-env.d.ts                     # Tipos generados por Next.js
├── next.config.ts                    # Configuración de Next.js (standalone, cacheComponents, turbopack)
├── package.json                      # Dependencias y scripts npm
├── package-lock.json                 # Lockfile de npm
├── tsconfig.json                     # Configuración de TypeScript
├── public/                           # Recursos estáticos SVG por defecto
│   ├── file.svg
│   ├── globe.svg
│   ├── next.svg
│   ├── vercel.svg
│   └── window.svg
└── src/
    ├── app/
    │   ├── api/
    │   │   └── carta/
    │   │       └── route.ts          # Endpoints GET (listar recientes) y POST (validar, generar y guardar)
    │   ├── favicon.ico               # Ícono de la aplicación
    │   ├── globals.css               # Import de Tailwind CSS, fuentes y clase .airmail-border
    │   ├── layout.tsx                # Layout raíz (lang="es", metadata, fuentes Fraunces y Plus Jakarta Sans)
    │   └── page.tsx                  # Página principal con header, CorrespondenciaApp y footer
    ├── components/
    │   ├── CorrespondenciaApp.tsx    # Estado del formulario, pestañas del buzón y lista de cartas recientes
    │   └── PostalSanta.tsx           # Renderizado de la postal de respuesta y estados de carga/vacío
    └── lib/
        ├── santa.ts                  # Generación de respuestas de Santa con plantillas y detección de palabras clave
        ├── store.ts                  # Almacén en memoria sobre globalThis (máx. 50 cartas)
        └── types.ts                  # Constantes de longitud y tipos CartaInput, RespuestaSanta y CartaRegistro
```

---

## 5. Cómo correr en local

### Requisitos previos
- **Node.js** (recomendado v20+ / v22 LTS, acorde con `@types/node: ^20` y `node:22-alpine` del `Dockerfile`).
- **npm** incluido con Node.js.

### Pasos

1. Instalar dependencias:
   ```bash
   npm install
   ```

2. Iniciar el servidor de desarrollo:
   ```bash
   npm run dev
   ```

3. Abrir la aplicación en el navegador:
   - [http://localhost:3000](http://localhost:3000)

### Otros scripts disponibles (`package.json`)
- **Build de producción:** `npm run build`
- **Ejecutar build de producción local:** `npm run start`
- **Linter:** `npm run lint`

---

## 6. Cómo desplegar en Cloud Run

El repositorio está preparado para ejecutarse en contenedor dentro de Google Cloud Run:
- `next.config.ts` habilita `output: "standalone"`.
- `Dockerfile` construye la imagen en 3 etapas (`deps`, `builder`, `runner`), ejecuta `node server.js` con el usuario no privilegiado `nextjs`, configura `PORT=8080` y `HOSTNAME="0.0.0.0"`, y expone el puerto `8080`.
- `.gcloudignore` omite `node_modules`, `.next`, `.git`, archivos `.env*`, logs y artefactos de build locales al desplegar desde código fuente.

### Opción A: Despliegue directo desde el código fuente

1. Autenticarse y seleccionar proyecto en Google Cloud CLI:
   ```bash
   gcloud auth login
   gcloud config set project TU_PROJECT_ID
   ```

2. Desplegar el servicio en Cloud Run (usando el `Dockerfile` de la raíz):
   ```bash
   gcloud run deploy posta-santa \
     --source . \
     --region us-central1 \
     --allow-unauthenticated \
     --port 8080
   ```

### Opción B: Construir imagen con Cloud Build y desplegar

```bash
gcloud builds submit --tag gcr.io/TU_PROJECT_ID/posta-santa

gcloud run deploy posta-santa \
  --image gcr.io/TU_PROJECT_ID/posta-santa \
  --region us-central1 \
  --allow-unauthenticated \
  --port 8080
```

> **Nota sobre escalado e instancias:** Mientras se utilice almacenamiento en memoria (`src/lib/store.ts`), cada instancia de Cloud Run mantiene su propia memoria y la pierde al escalar a cero o reiniciarse. Si se requiere consistencia entre peticiones durante pruebas con el store en memoria, se puede limitar temporalmente a `--max-instances 1`, aunque la solución definitiva es migrar a persistencia externa.

---

## 7. Decisiones tomadas

1. **Respuestas prediseñadas deterministas por ahora (`src/lib/santa.ts`):**
   - La función `generarRespuesta` es `async` y está diseñada como punto de extensión futuro, pero actualmente no llama a un LLM externo.
   - Utiliza `5` plantillas festivas (`PLANTILLAS_SANTA`) con sellos distintos (*Taller Central*, *Correo Exprés de Renos*, *Oficina Postal del Trineo*, *Estafeta Mágica*, *Despacho Real de Santa*).
   - Selecciona la plantilla mediante un hash determinista de `nombre|ciudad|carta` y añade una `notaPersonal` evaluando expresiones regulares sobre temáticas en la carta (familia/afecto, lectura/estudio/arte, juguetes/regalos, gratitud/ayuda o una nota general).
2. **Almacenamiento en memoria (`src/lib/store.ts`):**
   - Las cartas se guardan en `globalThis.__postaSantaCartas` para evitar duplicación de estado durante recargas en desarrollo y mantener una implementación sin dependencias externas ni configuración de base de datos.
   - Se mantiene un tope de `50` cartas en memoria (`MAX_CARTAS_EN_MEMORIA = 50`) y el endpoint `GET /api/carta` retorna hasta `20` cartas recientes.
3. **Endpoints dinámicos con `cacheComponents: true`:**
   - `next.config.ts` activa `cacheComponents: true` y `partialPrefetching: true`; por ello `GET /api/carta` invoca `await connection()` y responde con `"Cache-Control": "no-store"` para devolver siempre el estado actual de las cartas recientes en memoria.
4. **Build `standalone` para contenedor ligero:**
   - Se habilitó `output: "standalone"` en `next.config.ts` para copiar únicamente `.next/standalone`, `.next/static` y `public` en la etapa final del `Dockerfile`.
5. **Experiencia enfocada en español:**
   - `src/app/layout.tsx` define `lang="es"` y toda la interfaz, validaciones y fechas (`Intl.DateTimeFormat("es-ES")` y `toLocaleString("es-ES")`) están localizadas al español.

---

## 8. Pendientes

- **Conectar un modelo de IA para que Santa responda:**
  - Reemplazar la lógica basada en plantillas dentro de `generarRespuesta` (`src/lib/santa.ts`) por una llamada a un modelo de lenguaje (por ejemplo, **Gemini API**), conservando la firma y el contrato `RespuestaSanta` (`saludo`, `cuerpo`, `despedida`, `posdata`, `sello`, `fecha`, `mensajeCompleto`).
  - Incorporar manejo de variables de entorno/secretos (ej. Secret Manager en Cloud Run), timeouts, control de moderación/seguridad del contenido y fallback a plantillas en caso de fallo de la API externa.
- **Guardar las cartas de forma permanente:**
  - Reemplazar `src/lib/store.ts` (`globalThis.__postaSantaCartas`) por una base de datos persistente (por ejemplo, **Cloud Firestore**, **Cloud SQL / PostgreSQL** o **Supabase**) para que las cartas y respuestas sobrevivan reinicios y funcionen de manera compartida entre múltiples réplicas en Cloud Run.
- **Mejoras complementarias recomendadas:**
  - Agregar pruebas automatizadas (unitarias para `santa.ts` y `route.ts`, y end-to-end para el flujo de envío).
  - Evaluar paginación o filtrado en `Cartas recientes` y opciones de privacidad/moderación si el buzón es público.
  - Actualizar `README.md` (actualmente conserva la plantilla inicial de `create-next-app`) o enlazarlo con este `SPEC.md`.
