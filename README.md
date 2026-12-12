# 🎅 La Correspondencia de Santa (`posta-santa`)

![Version](https://img.shields.io/badge/version-0.1.0-B2242C)
![Next.js](https://img.shields.io/badge/Next.js-16.5.1-000000?logo=next.js)
![React](https://img.shields.io/badge/React-19.3.1-149ECA?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)
![Google Cloud Run](https://img.shields.io/badge/Google_Cloud-Cloud_Run-4285F4?logo=google-cloud)

Aplicación web festiva en español (*Oficina Postal del Polo Norte*) donde cualquier persona puede escribir una carta navideña a Santa Claus y recibir al instante una postal de respuesta personalizada y sellada, además de explorar las cartas enviadas recientemente en el buzón compartido.

🔗 **Demo en vivo:** [La Correspondencia de Santa](https://posta-santa-76772794397.us-central1.run.app/)

> **Estado del proyecto (`v0.1.0`):** Primera versión funcional lista para ejecución en contenedor y despliegue en **Google Cloud Platform (Cloud Run)**. El proyecto continuará evolucionando para incorporar respuestas generadas por IA y persistencia en base de datos.

---

## ✨ Características principales

- **Formulario de carta (`Escribe tu carta`):** Validación en cliente y servidor para nombre, ciudad y mensaje (hasta 500 caracteres), con contador en tiempo real y sugerencias rápidas.
- **Postal de respuesta sellada (`Postal de Santa`):** Tarjeta estilo correo aéreo con sello postal oficial, fecha formateada en español, saludo, cuerpo, firma y posdata personalizada.
- **Buzón compartido (`Cartas recientes`):** Consulta de las últimas 20 cartas enviadas mediante `GET /api/carta`.
- **Ambientación navideña:** Tipografía editorial (`Fraunces` y `Plus Jakarta Sans`), ilustraciones del Polo Norte y soporte de música navideña.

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
   gcloud services enable run.googleapis.com cloudbuild.googleapis.com
   ```

3. Despliega el servicio en Cloud Run (Cloud Build detectará automáticamente el `Dockerfile` en la raíz):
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

> **Nota sobre almacenamiento en esta v0.1.0:** Actualmente las cartas se almacenan en memoria (`src/lib/store.ts`), por lo que cada instancia de Cloud Run mantiene su propio estado y se reinicia al escalar a cero. Para pruebas consistentes mientras se implementa una base de datos externa, puedes añadir `--max-instances 1` al comando de despliegue.

---

## 🛠️ Stack tecnológico

| Capa | Tecnología |
| :--- | :--- |
| **Framework** | Next.js `16.5.1` (App Router, `output: "standalone"`, Turbopack) |
| **UI** | React `19.3.1`, Tailwind CSS `4.3.3` |
| **Lenguaje** | TypeScript `^5` |
| **Backend / API** | Next.js Route Handlers (`src/app/api/carta/route.ts`) |
| **Contenedor / Cloud** | Docker multi-stage (`node:22-alpine`), Google Cloud Run |
| **Calidad de código** | ESLint `^10` (`eslint-config-next`) |

---

## 💻 Desarrollo local

### Requisitos previos
- **Node.js** `20+` (recomendado **v22 LTS**, alineado con el `Dockerfile`).
- **npm** (incluido con Node.js).

### Instalación y ejecución

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar el servidor de desarrollo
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
| `GET` | `/api/carta` | Retorna hasta las últimas `20` cartas enviadas (`Cache-Control: no-store`). |
| `POST` | `/api/carta` | Valida `nombre`, `ciudad` y `carta`, genera la postal de respuesta y la guarda en memoria. |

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
    │   ├── api/carta/route.ts  # Route Handlers GET y POST
    │   ├── globals.css         # Estilos globales y borde correo aéreo
    │   ├── layout.tsx          # Layout raíz (lang="es", metadata, fuentes)
    │   └── page.tsx            # Página principal
    ├── components/
    │   ├── CorrespondenciaApp.tsx
    │   └── PostalSanta.tsx
    └── lib/
        ├── musicaNavidad.ts    # Reproducción de música navideña
        ├── santa.ts            # Generación determinista de respuestas de Santa
        ├── store.ts            # Almacén en memoria (máx. 50 cartas)
        └── types.ts            # Tipos y constantes de validación
```

Para más detalles sobre arquitectura y decisiones de diseño, consulta [SPEC.md](./SPEC.md).

---

## 🗺️ Roadmap (Próximas versiones)

- [ ] **Respuestas con IA:** Integrar **Gemini API** (con manejo de secretos mediante Secret Manager en Cloud Run) manteniendo fallback a plantillas.
- [ ] **Persistencia externa:** Migrar el almacén en memoria (`src/lib/store.ts`) a **Cloud Firestore** o **Cloud SQL (PostgreSQL)**.
- [ ] **Pruebas automatizadas:** Añadir tests unitarios y end-to-end para el flujo de envío y la API.

---

## 🧩 Contexto y créditos

- **Versión:** `0.1.0` (primera versión pública; el proyecto seguirá evolucionando).
- **Origen del proyecto:** Inspirado en un reto propuesto en "12 días Gemini", con decisiones de diseño, arquitectura, experiencia visual e implementación desarrolladas de forma independiente.
- **Entorno de desarrollo:** Construido con **Google Antigravity** y Next.js App Router.
- **Especificación técnica:** Documentada en [SPEC.md](./SPEC.md).

---

## 📄 Licencia

Este proyecto se publica bajo la licencia **MIT** — consulta el archivo `LICENSE` para más detalles.

=======
