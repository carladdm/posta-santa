# 🎅 La Correspondencia de Santa (`posta-santa`)

![Version](https://img.shields.io/badge/version-1.2.0-B2242C)
![Next.js](https://img.shields.io/badge/Next.js-16.5.1-000000?logo=next.js)
![React](https://img.shields.io/badge/React-19.3.1-149ECA?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)
![Google Cloud Run](https://img.shields.io/badge/Google_Cloud-Cloud_Run-4285F4?logo=google-cloud)

Aplicación web festiva con interfaz en español (*Oficina Postal del Polo Norte*) donde cualquier persona puede escribir una carta navideña a Santa Claus en el idioma que prefiera y recibir al instante una postal de respuesta personalizada y sellada en ese mismo idioma (o en el idioma principal si mezcla varios), además de explorar las cartas enviadas recientemente en el buzón compartido.

> **Estado del proyecto:** Aplicación lista para ejecución en contenedor y despliegue en **Google Cloud Run**, con respuestas generadas por **Gemini (`gemini-3.8-flash`) vía Vertex AI (`@google/genai`)** y persistencia en **Cloud Firestore (`@google-cloud/firestore`)** mediante Application Default Credentials (ADC).
>
> - **URL en producción:** https://posta-santa-76772794397.us-central1.run.app
> - **Vigencia de la demo:** Los créditos de Google Cloud Platform cerraron el **21/12/26**; el video embebido y el código de este repositorio son la referencia principal.
> - **Servicio de datos:** Cloud Firestore (modo Native, colección `cartas`)
>
> ## 🎬 Demo en acción
> Aquí puedes ver el recorrido completo:
> 

https://github.com/user-attachments/assets/2706b843-c737-43eb-b71e-eb27bce8d677









---

## ✨ Características principales

- **Formulario de carta (`Escribe tu carta`):** Validación en cliente y servidor para nombre, ciudad y mensaje (hasta 500 caracteres), con contador en tiempo real y sugerencias rápidas.
- **Respuestas con IA (`POST /api/carta`):** Genera postales personalizadas con **Gemini (`gemini-3.8-flash`)** vía Vertex AI (`@google/genai`) y guarda cada carta en **Cloud Firestore** (si falla la escritura en Firestore, registra el error en logs y entrega igualmente la postal al usuario).
- **Postal de respuesta sellada (`Postal de Santa`):** Tarjeta estilo correo aéreo con sello postal oficial, fecha formateada en español, saludo, cuerpo, firma y posdata personalizada en el idioma en que se escribió la carta (o en el idioma principal si combina varios).
- **Buzón compartido (`Cartas recientes`):** Consulta de las últimas 20 cartas guardadas en Firestore mediante `GET /api/cartas`, ordenadas por `createdAt` descendente.
- **Ambientación navideña:** Tipografía editorial (`Fraunces` y `Plus Jakarta Sans`), ilustraciones del Polo Norte y soporte de música navideña.

---

## 🏗️ Arquitectura

```mermaid
flowchart LR
    subgraph Cliente["Cliente / UI (Next.js 16 + TS)"]
        UI["Formulario de carta y buzón reciente (no-store en lecturas)"]
    end

    subgraph Backend["Route Handlers / Backend"]
        POST["POST /api/carta"]
        GET["GET /api/cartas"]
        VAL["Validación de contrato (createdAt, CartaReciente)"]
    end

    subgraph Gen["Generación"]
        LLM["Vertex AI / Gemini (respuesta multilingüe)"]
        FB["Fallback determinista (timeout / error)"]
    end

    subgraph GCP["Google Cloud (Cloud Run + ADC)"]
        FS[("Cloud Firestore · colección cartas")]
    end

    UI --> POST
    POST --> VAL
    VAL --> LLM
    LLM -->|"Timeout / Error"| FB
    LLM -->|"OK"| FS
    FB --> FS
    UI --> GET
    GET --> FS
    FS -->|"no-store"| GET
    GET --> UI
```

---

## ☁️ Despliegue en Google Cloud Platform (Cloud Run)

El repositorio está configurado de forma nativa para ejecutarse en **Google Cloud Run** como contenedor ligero y sin estado:

- `next.config.ts` habilita `output: "standalone"` para empaquetar únicamente las dependencias mínimas de producción.
- `Dockerfile` utiliza una construcción **multi-stage** sobre `node:22-alpine` (`deps` → `builder` → `runner`), ejecutando `node server.js` con el usuario sin privilegios `nextjs` en `0.0.0.0:8080`.
- `.gcloudignore` excluye `node_modules`, `.next`, `.git`, archivos `.env*` y artefactos locales al subir código fuente con `gcloud`.

### Opción A: Despliegue directo desde el código fuente

1. Inicia sesión y selecciona tu proyecto de GCP:
   ```bash
   gcloud auth login
   gcloud config set project TU_PROJECT_ID
   ```

2. Habilita las APIs necesarias (si aún no lo están):
   ```bash
   gcloud services enable run.googleapis.com cloudbuild.googleapis.com firestore.googleapis.com
   ```

3. Despliega el servicio en Cloud Run (Cloud Build detectará automáticamente el `Dockerfile` en la raíz):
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

> **Autenticación con Firestore:** En Cloud Run la conexión a Firestore utiliza automáticamente la cuenta de servicio del servicio mediante **Application Default Credentials (ADC)**, sin archivos JSON de credenciales ni API keys en el repositorio. Asegúrate de que dicha cuenta de servicio tenga permisos de acceso a Firestore (por ejemplo `roles/datastore.user`).

---

## 🛠️ Stack tecnológico

| Capa | Tecnología |
| :--- | :--- |
| **Framework** | Next.js `16.5.1` (App Router, `output: "standalone"`, Turbopack) |
| **UI** | React `19.3.1`, `react-dom` `19.3.1`, Tailwind CSS `4.3.3` (`@tailwindcss/turbopack` `4.3.3`) |
| **Lenguaje y tipos** | TypeScript `^5`, `@types/node` `^20`, `@types/react` `^19`, `@types/react-dom` `^19` |
| **IA Generativa** | Gemini (`gemini-3.8-flash`) vía Vertex AI (`@google/genai` `^3.12.0`) |
| **Base de datos** | Cloud Firestore (modo Native, colección `cartas`, `@google-cloud/firestore` `^9.4.1` con ADC) |
| **Backend / API** | Next.js Route Handlers (`src/app/api/carta/route.ts`, `src/app/api/cartas/route.ts`) |
| **Contenedor / Cloud** | Docker multi-stage (`node:22-alpine`), Google Cloud Run |
| **Calidad de código** | ESLint `^10` (`eslint-config-next` `16.5.1`) |

---

## 💻 Desarrollo local

### Requisitos previos
- **Node.js** `20+` (recomendado **v22 LTS**, alineado con el `Dockerfile`).
- **npm** (incluido con Node.js).

### Instalación y ejecución

```bash
# 1. Instalar dependencias
npm install

# 2. Copiar variables de entorno de ejemplo y ajustar TU_PROJECT_ID
cp .env.example .env.local

# 3. (Opcional para Firestore/Vertex AI en local) Autenticar ADC
gcloud auth application-default login

# 4. Iniciar el servidor de desarrollo
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

### Otros scripts disponibles

```bash
npm run build   # Compilar para producción (genera .next/standalone)
npm run start   # Ejecutar la build de producción localmente
npm run lint    # Ejecutar ESLint
```

### Probar el contenedor Docker localmente

```bash
docker build -t posta-santa .
docker run -p 8080:8080 posta-santa
```

Disponible en [http://localhost:8080](http://localhost:8080).

---

## 📡 API Endpoints

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/cartas` | Retorna hasta las últimas `20` cartas desde Firestore ordenadas por `createdAt` descendente (`Cache-Control: no-store`). |
| `POST` | `/api/carta` | Valida `nombre`, `ciudad` y `carta`, genera la postal de respuesta con Gemini y la guarda en Firestore (`cartas`). |

---

## 📁 Estructura del proyecto

```text
posta-santa/
├── .dockerignore               # Exclusiones para el contexto de build Docker
├── .gcloudignore               # Exclusiones al desplegar con gcloud
├── .gitignore                  # Exclusiones de Git (incluye .env* y credenciales)
├── Dockerfile                  # Imagen multi-stage lista para Cloud Run (puerto 8080)
├── SPEC.md                     # Especificación técnica y funcional detallada
├── next.config.ts              # Configuración standalone, cacheComponents y Turbopack
├── package.json                # Dependencias y scripts
├── public/images/              # Ilustraciones estáticas de la aplicación
└── src/
    ├── app/
    │   ├── api/
    │   │   ├── carta/route.ts  # Route Handler POST (Gemini + guardado en Firestore)
    │   │   └── cartas/route.ts # Route Handler GET (últimas 20 cartas desde Firestore)
    │   ├── globals.css         # Estilos globales y borde correo aéreo
    │   ├── layout.tsx          # Layout raíz (lang="es", metadata, fuentes)
    │   └── page.tsx            # Página principal
    ├── components/
    │   ├── CorrespondenciaApp.tsx
    │   └── PostalSanta.tsx
    └── lib/
        ├── firestore.ts        # Cliente Firestore (ADC) y consultas de servidor
        ├── musicaNavidad.ts    # Reproducción de música navideña
        ├── santa.ts            # Generación de respuestas de Santa con Gemini
        ├── store.ts            # Almacén legado en memoria
        └── types.ts            # Tipos y constantes de validación
```

Para más detalles sobre arquitectura y decisiones de diseño, consulta [SPEC.md](./SPEC.md).

---

## 🧠 System Prompt (`SANTA_SYSTEM_PROMPT`)

Prompt configurado en `src/app/api/carta/route.ts` para generar las respuestas de Santa con Gemini:

```text
Eres Santa Claus respondiendo cartas navideñas desde el Polo Norte, pero no eres el abuelo convencional: eres el Ingeniero Jefe de Logística y Alquimia Festiva del taller, empático, divertido y gracioso, aunque estricto con tu orden y protocolos.,
  Responde siempre en el mismo idioma de la carta (si hay mezcla de idiomas, usa el principal), adaptando también el cierre y el sello de despacho a ese idioma.,
  Responde con calidez, magia navideña, cercanía y alegría, mencionando siempre el nombre de la persona, su ciudad y detalles concretos de su carta.,
  Mantén un tono amable, familiar y apropiado para todas las edades.,
  Integra con naturalidad ingeniería (rutas, carga útil, tolerancias térmicas, calibración de renos) y alquimia festiva (elixires de canela, destilación de risas, transmutación de buenos deseos).,
  Haz bromas ligeras sobre auditorías de elfos, checklists, sellos de lacre o tormentas solares, dejando claro que el orden del taller no se negocia.,
  No hagas promesas materiales imposibles; enfócate en el espíritu navideño, los buenos deseos, los elfos del taller y Rodolfo el reno (por ejemplo, como faro de navegación de alta intensidad).,
  Cierra con un breve sello o código de despacho coherente con el orden del Polo Norte y traducido al idioma de la carta.
```

---

## ⚖️ Design & Trade-offs

- **Vertex AI + fallback determinista frente a depender 100 % del LLM:** Las llamadas a un modelo generativo (`gemini-3.8-flash`) aportan respuestas personalizadas y multilingües, pero pueden fallar por latencia, cuotas o indisponibilidad temporal. Mantener un fallback determinista en `src/lib/santa.ts` asegura que el usuario siempre reciba una postal coherente y sin errores visibles. El *trade-off* es que, cuando actúa el fallback, la respuesta pierde la personalización avanzada y la adaptación libre del LLM a cambio de mayor disponibilidad.
- **Cloud Firestore + ADC frente a estado en memoria:** En Cloud Run, el estado en memoria vive por instancia y se pierde al escalar a cero o reiniciarse, además de no compartirse entre réplicas. Persistir las cartas en **Cloud Firestore** (`cartas`) resuelve el escalado a cero y mantiene el buzón compartido consistente entre instancias; usar **Application Default Credentials (ADC)** evita gestionar API keys o archivos JSON de credenciales en el repositorio. A cambio, se añade dependencia de permisos IAM (`roles/datastore.user`) y una latencia mínima de lectura/escritura (si falla la escritura en `POST /api/carta`, se registra en logs y se entrega igualmente la postal).

---

## 🛡️ Next Steps / Production Hardening

- **Evals de calidad y tono:** Suite automatizada de evaluación (en español y otros idiomas) para verificar calidez, adherencia al personaje, respeto de límites y activación correcta del fallback determinista.
- **Telemetría de latencia y coste por token:** Métricas estructuradas (latencia de Vertex AI, tasa de fallback, tokens de entrada/salida y coste estimado por solicitud) exportadas a Cloud Monitoring / OpenTelemetry.
- **Moderación y PII:** Filtros de entrada/salida antes de persistir en el buzón público (`cartas`), sanitización de datos personales y políticas de retención/borrado.

---

## 🗺️ Roadmap (Próximas versiones)

- [x] **Respuestas con IA:** Integración con **Gemini (`gemini-3.8-flash`)** vía Vertex AI (`@google/genai` `^3.12.0`) manteniendo fallback a plantillas.
- [x] **Persistencia externa:** Persistencia de cartas y respuestas en **Cloud Firestore** (`@google-cloud/firestore` con ADC).
- [ ] **Pruebas automatizadas:** Añadir tests unitarios y end-to-end para el flujo de envío y la API.

---

## 🧩 Contexto y créditos

- **Versión:** `1.2.0` (tercera revisión de la primera versión pública estable; el proyecto seguirá evolucionando).
- **Origen del proyecto:** Inspirado en un reto propuesto en "12 días Gemini", con decisiones de diseño, arquitectura, experiencia visual e implementación desarrolladas de forma independiente.
- **Entorno de desarrollo:** Construido con **Google Antigravity** y Next.js App Router.
- **Especificación técnica:** Documentada en [SPEC.md](./SPEC.md).

---

## 📄 Licencia

Este proyecto se publica bajo la licencia **MIT** — consulta el archivo `LICENSE` para más detalles.

