# SPEC — La Correspondencia de Santa (`posta-santa`)

Documentación técnica y funcional de la aplicación **La Correspondencia de Santa** (*Oficina Postal del Polo Norte*), versión `1.2.0`.

---

## 1. Objetivo

Ofrecer una experiencia web festiva con interfaz en español donde cualquier persona pueda escribir y enviar una carta navideña dirigida a Santa Claus en el idioma que prefiera (indicando su nombre, ciudad y mensaje) y recibir al instante una postal de respuesta personalizada y sellada desde el Polo Norte en ese mismo idioma (o en el idioma principal si se mezclan varios), además de poder consultar las cartas enviadas recientemente en el buzón compartido.

---

## 2. Stack técnico

- **Framework:** Next.js `16.5.1` (App Router, `output: "standalone"`, `cacheComponents: true`, `partialPrefetching: true`, Turbopack).
- **UI y librería:** React `19.3.1` y React DOM `19.3.1`.
- **Lenguaje:** TypeScript (`^5`).
- **IA Generativa:** Gemini (`gemini-3.8-flash`) vía Vertex AI (`@google/genai` `^3.12.0`).
- **Base de datos:** Cloud Firestore en modo Native, colección `cartas` (`@google-cloud/firestore` `^9.4.1`) mediante Application Default Credentials (ADC).
- **Estilos y tipografía:**
  - Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`).
  - CSS personalizado en `src/app/globals.css` (borde estilo correo aéreo `.airmail-border` y tokens de fuentes).
  - Fuentes de Google mediante `next/font/google`: `Fraunces` (serif) y `Plus_Jakarta_Sans` (sans).
- **Backend / API:** Route Handlers de Next.js (`src/app/api/carta/route.ts` y `src/app/api/cartas/route.ts`) usando `node:crypto` (`randomUUID`) y `next/server` (`NextResponse`, `connection`).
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
- **Sugerencias rápidas:** Frases predefinidas que permiten rellenar o complementar el texto de la carta con un clic, evitando duplicados y respetando el límite de `500` caracteres.
- **Validación y envío:**
  - Valida en cliente y en el servidor (`POST /api/carta`) que los tres campos existan tras aplicar `.trim()` y no superen sus longitudes máximas.
  - Genera la respuesta con **Gemini (`gemini-3.8-flash`)** vía `src/lib/santa.ts` (con fallback a plantillas) y persiste la carta en **Cloud Firestore** (`guardarCartaFirestore`). Si la escritura en Firestore falla, registra el error en logs y devuelve igualmente la postal al usuario.
  - Muestra estado de envío (`Enviando al Polo Norte...`), mensajes de error accesibles (`role="alert"`) y al recibir respuesta exitosa selecciona la nueva postal, la agrega al inicio de la lista reciente y limpia el campo `carta`.

### 3.2 Postal de Santa (`Postal de Santa`)
Implementado en `src/components/PostalSanta.tsx`:
- **Estados visuales:**
  1. **Enviando (`enviando = true`):** muestra un estado animado (`role="status"`, `aria-live="polite"`) indicando que los elfos están entregando la carta.
  2. **Sin carta activa:** muestra un estado vacío invitando a escribir una carta en el panel izquierdo.
  3. **Postal generada:** tarjeta con borde de correo aéreo (`.airmail-border`) que muestra:
     - Encabezado *Correo Oficial del Polo Norte* con destinatario (`nombre` y `ciudad`).
     - Sello postal con emblema `NP`, nombre del taller/oficina (`respuesta.sello`) y fecha formateada en español (`respuesta.fecha`).
     - Cuerpo de la carta: `saludo`, `cuerpo`, `despedida`, firma `Santa Claus` y bloque destacado con `posdata`, redactados en el idioma en que se escribió la carta (o en el idioma principal si se mezclan varios).

### 3.3 Cartas recientes (`Cartas recientes`)
Implementado en `src/components/CorrespondenciaApp.tsx`, `src/app/api/cartas/route.ts` y `src/lib/firestore.ts`:
- **Endpoint dedicado:** `GET /api/cartas` consulta **Cloud Firestore** (`obtenerCartasFirestore(20)`) ordenando por `createdAt` descendente y responde con `Cache-Control: no-store`.
- **Pestaña dedicada:** muestra el contador total de cartas cargadas en una insignia junto al título de la pestaña.
- **Listado:** muestra cada carta con `nombre`, `ciudad`, fecha/hora local formateada en `es-ES` (`createdAt`), un extracto y el botón para abrir la **Postal de Santa**.

### 3.4 Ambientación navideña
- Ilustraciones estáticas en `public/images/` (`polo-norte-aldea.jpg`, `polo-norte-aurora.jpg`, `reno-acuarela.jpg`, `reno-acuarela.png`, `santa-saludando.jpg`, `santa-saludando.png`).
- Soporte de música navideña en `src/lib/musicaNavidad.ts`.

---

## 4. Estructura de archivos

```text
posta-santa/
├── .dockerignore                     # Exclusiones para el contexto de build Docker
├── .gcloudignore                     # Exclusiones al subir código fuente con gcloud
├── .gitignore                        # Exclusiones de control de versiones
├── AGENTS.md                         # Recordatorios/reglas internas de Next.js para agentes
├── Dockerfile                        # Imagen multi-stage (deps -> builder -> runner standalone)
├── LICENSE                           # Licencia MIT
├── README.md                         # Documentación principal y guía de despliegue
├── SPEC.md                           # Especificación técnica y funcional (este archivo)
├── eslint.config.mjs                 # Configuración de ESLint
├── next-env.d.ts                     # Tipos generados por Next.js
├── next.config.ts                    # Configuración de Next.js (standalone, cacheComponents, turbopack)
├── package.json                      # Dependencias y scripts npm
├── package-lock.json                 # Lockfile de npm
├── tsconfig.json                     # Configuración de TypeScript
├── public/
│   ├── images/                       # Ilustraciones del Polo Norte, Santa y renos
│   └── *.svg                         # Recursos estáticos SVG base
└── src/
    ├── app/
    │   ├── api/
    │   │   ├── carta/
    │   │   │   └── route.ts          # POST (validar, generar con Gemini y guardar en Firestore) y GET legado (store en memoria)
    │   │   └── cartas/
    │   │       └── route.ts          # GET (últimas 20 cartas desde Firestore)
    │   ├── favicon.ico               # Ícono de la aplicación
    │   ├── globals.css               # Import de Tailwind CSS, fuentes y clase .airmail-border
    │   ├── layout.tsx                # Layout raíz (lang="es", metadata, fuentes Fraunces y Plus Jakarta Sans)
    │   └── page.tsx                  # Página principal con header, CorrespondenciaApp y footer
    ├── components/
    │   ├── CorrespondenciaApp.tsx    # Estado del formulario, pestañas del buzón y lista de cartas recientes
    │   └── PostalSanta.tsx           # Renderizado de la postal de respuesta y estados de carga/vacío
    └── lib/
        ├── firestore.ts              # Cliente Firestore singleton (ADC) y consultas de servidor
        ├── musicaNavidad.ts          # Reproducción de música navideña
        ├── santa.ts                  # Generación de respuestas de Santa con Gemini (y fallback a plantillas)
        ├── store.ts                  # Almacén legado en memoria sobre globalThis
        └── types.ts                  # Constantes de longitud y tipos CartaInput, RespuestaSanta, CartaReciente y CartaRegistro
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

2. (Opcional para Firestore en local) Autenticar Application Default Credentials:
   ```bash
   gcloud auth application-default login
   ```

3. Iniciar el servidor de desarrollo:
   ```bash
   npm run dev
   ```

4. Abrir la aplicación en el navegador:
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

2. Habilitar las APIs necesarias:
   ```bash
   gcloud services enable run.googleapis.com cloudbuild.googleapis.com firestore.googleapis.com
   ```

3. Desplegar el servicio en Cloud Run (usando el `Dockerfile` de la raíz):
   ```bash
   gcloud run deploy posta-santa \
     --source . \
     --region us-central1 \
     --allow-unauthenticated \
     --update-env-vars GOOGLE_CLOUD_PROJECT=TU_PROJECT_ID
   ```

### Opción B: Construir imagen con Cloud Build y desplegar

```bash
gcloud builds submit --tag gcr.io/TU_PROJECT_ID/posta-santa

gcloud run deploy posta-santa \
  --image gcr.io/TU_PROJECT_ID/posta-santa \
  --region us-central1 \
  --allow-unauthenticated \
  --update-env-vars GOOGLE_CLOUD_PROJECT=TU_PROJECT_ID
```

> **Autenticación con Firestore:** En Cloud Run la conexión utiliza automáticamente la cuenta de servicio mediante **Application Default Credentials (ADC)**. Asegúrate de que dicha cuenta tenga permisos sobre Firestore (por ejemplo `roles/datastore.user`).

---

## 7. Decisiones tomadas

1. **Respuestas con IA vía Vertex AI y fallback a plantillas (`src/lib/santa.ts`):**
   - `POST /api/carta` utiliza `gemini-3.8-flash` mediante `@google/genai` con `SANTA_SYSTEM_PROMPT` (definido en `src/app/api/carta/route.ts`).
   - El prompt instruye a Santa a responder siempre en el mismo idioma de la carta (o en el principal si hay mezcla), adaptando también el cierre y el sello de despacho.
2. **Persistencia en Cloud Firestore (`src/lib/firestore.ts`):**
   - Las cartas se almacenan en la colección `cartas` usando un cliente singleton con ADC y `FieldValue.serverTimestamp()` para `createdAt`.
   - Si falla la escritura en Firestore durante `POST /api/carta`, se registra el error en logs y se entrega igualmente la postal al usuario.
   - `src/lib/store.ts` y el handler `GET /api/carta` se mantienen como código legado en memoria.
3. **Endpoints dinámicos con `cacheComponents: true`:**
   - `next.config.ts` activa `cacheComponents: true` y `partialPrefetching: true`; por ello `GET /api/cartas` y `GET /api/carta` invocan `await connection()` y responden con `"Cache-Control": "no-store"`.
4. **Build `standalone` para contenedor ligero:**
   - Se habilitó `output: "standalone"` en `next.config.ts` para copiar únicamente `.next/standalone`, `.next/static` y `public` en la etapa final del `Dockerfile`.
5. **Interfaz en español con correspondencia multilingüe:**
   - `src/app/layout.tsx` define `lang="es"` y la interfaz, validaciones y fechas están localizadas al español, mientras que el contenido de la respuesta de Santa se adapta al idioma de cada carta.

---

## 8. Estado y pendientes

- **Completado:**
  - Integración con **Gemini (`gemini-3.8-flash`)** vía Vertex AI (`@google/genai`) manteniendo fallback a plantillas.
  - Persistencia de cartas y respuestas en **Cloud Firestore** (`@google-cloud/firestore` con ADC).
  - Documentación principal actualizada en `README.md`.
- **Pendientes:**
  - Agregar pruebas automatizadas (unitarias para `santa.ts` y Route Handlers, y end-to-end para el flujo de envío).
  - Evaluar paginación o filtrado en `Cartas recientes` y opciones de moderación/privacidad si el buzón es público.
  - Evaluar la limpieza del almacén legado en memoria (`src/lib/store.ts`) y del handler `GET /api/carta`.
