# ShortURL

Acortador de enlaces full-stack construido con React, FastAPI y SQLite. Permite convertir una URL extensa en un identificador corto, copiar el resultado y redirigir al destino original.

> Proyecto creado como demostración de integración entre una interfaz React y una API REST propia.

## Características

- Generación segura de identificadores cortos.
- Persistencia local con SQLite.
- Reutilización del mismo enlace corto para URLs ya registradas.
- Redirecciones HTTP reales.
- Validación tanto en el cliente como en el servidor.
- Estados accesibles de carga, error y éxito.
- Copia del enlace al portapapeles.
- Diseño responsive y soporte para movimiento reducido.
- Documentación interactiva de la API en `/docs`.
- Límite configurable de solicitudes para proteger la creación de enlaces.
- Logs estructurados con identificadores de solicitud y tiempos de respuesta.
- Health check que verifica también la conexión con la base de datos.

## Arquitectura

```text
Navegador
   │
   ├── React + Vite ── POST /api/shorten
   │                         │
   │                    FastAPI
   │                         │
   │                      SQLite
   │
   └── GET /r/{id} ── redirección al destino original
```

En producción, FastAPI puede servir también la compilación de React, por lo que el proyecto se despliega como un único servicio.

El repositorio incluye un `Dockerfile` listo para desplegar ese servicio en cualquier plataforma compatible con contenedores.

## Tecnologías

- React 18 y Vite 6
- FastAPI y Pydantic
- SQLAlchemy y SQLite
- CSS moderno sin frameworks de interfaz
- Node Test Runner y `unittest`

## Instalación

### Requisitos

- Node.js 20 o superior
- Python 3.11 o superior

### 1. Instalar dependencias

```bash
npm ci
python -m venv .venv
```

Activa el entorno virtual:

```bash
# Windows PowerShell
.venv\Scripts\Activate.ps1

# macOS / Linux
source .venv/bin/activate
```

```bash
pip install -r requirements.txt
```

### 2. Desarrollo

En una terminal inicia la API:

```bash
uvicorn backend.api:app --reload
```

En otra terminal inicia la interfaz:

```bash
npm run dev
```

Abre [http://localhost:5173](http://localhost:5173). Vite enviará las rutas `/api` y `/r` al backend local.

### 3. Producción local

```bash
npm run build
uvicorn backend.api:app --host 0.0.0.0 --port 8000
```

Abre [http://localhost:8000](http://localhost:8000).

## Variables de entorno

El proyecto funciona localmente sin configuración adicional. Consulta `.env.example` para personalizar:

- `DATABASE_URL`: conexión de base de datos.
- `ALLOWED_ORIGINS`: orígenes permitidos por CORS.
- `VITE_API_URL`: URL pública de la API si frontend y backend se despliegan por separado.

Nunca incluyas credenciales reales en variables `VITE_*`: su contenido queda expuesto en el navegador.

## Calidad

```bash
npm run lint
npm test
npm run test:backend
npm run build
```

## Endpoints

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/api/health` | Comprueba el estado del servicio. |
| `POST` | `/api/shorten` | Crea o recupera un enlace corto. |
| `GET` | `/r/{short_id}` | Redirige a la URL original. |

Ejemplo de solicitud:

```json
{
  "original_url": "https://example.com/un-enlace-extenso"
}
```

## Seguridad

- El proyecto no necesita claves de terceros.
- Solo acepta URLs HTTP y HTTPS.
- Los identificadores se generan con aleatoriedad criptográfica.
- La base de datos y los archivos de entorno se excluyen de Git.
- Las respuestas incluyen cabeceras defensivas y un identificador de solicitud.
- `POST /api/shorten` está protegido por un límite configurable por cliente.

El límite incluido funciona por proceso y es suficiente para la instancia única de esta demo. Para escalar horizontalmente sería necesario compartir el contador mediante Redis u otro almacén externo.

## Despliegue en Render

El archivo `render.yaml` define un Web Service Docker con health check y un disco persistente de 1 GB para SQLite.

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/JorgeOteiza/Short-url)

Al crear el Blueprint, revisa antes de confirmar:

- Plan `Starter` para el servicio web.
- Disco `short-url-data` montado en `/var/data`.
- `DATABASE_URL=sqlite:////var/data/shorturl.db`.
- Health check `/api/health`.

Los discos persistentes de Render requieren un servicio de pago. Si prefieres una opción sin disco, migra la persistencia a PostgreSQL antes de desplegar; no publiques SQLite sobre un sistema de archivos efímero.

Render ejecutará automáticamente un nuevo despliegue cuando las comprobaciones de CI de `main` terminen correctamente.

## Operación

Cada solicitud genera una línea JSON en los logs del servicio con:

- ID de solicitud.
- Método y ruta.
- Estado HTTP.
- Duración en milisegundos.

Para comprobar la aplicación desde un monitor externo utiliza:

```text
GET https://tu-dominio/api/health
```

La respuesta saludable es:

```json
{
  "status": "ok",
  "database": "connected"
}
```

## Licencia

Distribuido bajo la licencia MIT. Consulta [LICENSE](LICENSE).
