# ShortURL

Aplicación full stack para convertir direcciones extensas en enlaces fáciles de compartir, generar códigos QR descargables y consultar estadísticas de uso. Está construida con React y FastAPI, con SQLite para desarrollo y PostgreSQL en producción.

**Demo:** [short-url-cl.onrender.com](https://short-url-cl.onrender.com)

> El servicio utiliza el plan gratuito de Render. La primera visita después de un periodo de inactividad puede tardar cerca de un minuto mientras la instancia se reactiva.

![Vista principal de ShortURL en escritorio](docs/screenshots/portada-escritorio.png)

## Características

- Generación segura de identificadores cortos.
- Persistencia con SQLite en desarrollo y PostgreSQL en producción.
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
- Conteo de visitas y fecha de creación para cada enlace.
- Historial de los cinco enlaces recientes guardado únicamente en el navegador.
- Generación y descarga de códigos QR en PNG sin enviar el contenido a terceros.
- Página 404 amigable para identificadores inexistentes.

## Recorrido visual

### Acortamiento de enlaces

La aplicación genera un enlace persistente, permite copiarlo y muestra sus visitas y fecha de creación.

![Resultado de un enlace acortado en escritorio](docs/screenshots/enlace-acortado-escritorio.png)

### Generación de códigos QR

El QR se crea localmente en el navegador, puede descargarse como PNG y no envía su contenido a servicios externos.

![Código QR generado en escritorio](docs/screenshots/qr-generado-escritorio.png)

### Diseño responsive

La interfaz reorganiza el contenido y conserva los dos flujos completos en tablets y teléfonos.

<table>
  <tr>
    <th>iPad Air</th>
    <th>iPad Air · QR generado</th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/qr-ipad-inicial.png" alt="Generador QR en iPad Air" /></td>
    <td><img src="docs/screenshots/qr-generado-ipad.png" alt="Código QR generado en iPad Air" /></td>
  </tr>
  <tr>
    <th>iPhone 12 Pro</th>
    <th>iPhone 12 Pro · QR generado</th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/inicio-iphone.png" alt="Vista inicial en iPhone 12 Pro" /></td>
    <td><img src="docs/screenshots/qr-generado-iphone.png" alt="Código QR generado en iPhone 12 Pro" /></td>
  </tr>
</table>

## Arquitectura

```text
Navegador
   │
   ├── React + Vite ── POST /api/shorten
   │                         │
   │                    FastAPI
   │                         │
   │               SQLite / PostgreSQL
   │
   └── GET /r/{id} ── redirección al destino original
```

En producción, FastAPI puede servir también la compilación de React, por lo que el proyecto se despliega como un único servicio.

El repositorio incluye un `Dockerfile` listo para desplegar ese servicio en cualquier plataforma compatible con contenedores.

## Tecnologías

- React 18 y Vite 6
- FastAPI y Pydantic
- SQLAlchemy, SQLite y PostgreSQL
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

La API dispone de documentación interactiva en [short-url-cl.onrender.com/docs](https://short-url-cl.onrender.com/docs).

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/api/health` | Comprueba el estado del servicio. |
| `POST` | `/api/shorten` | Crea o recupera un enlace corto. |
| `GET` | `/api/links/{short_id}/stats` | Consulta visitas y fecha de creación. |
| `GET` | `/r/{short_id}` | Redirige a la URL original. |

![Endpoints principales en Swagger UI](docs/screenshots/documentacion-api.png)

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
- En producción, el límite identifica al cliente mediante la cabecera verificada de Cloudflare proporcionada por Render.
- Se rechazan destinos locales, direcciones IP privadas y URLs que incluyan credenciales.
- Las rutas de API y redirección indican a los buscadores que no deben indexarlas.

El límite incluido funciona por proceso y es suficiente para la instancia única de esta demo. Para escalar horizontalmente sería necesario compartir el contador mediante Redis u otro almacén externo.

## Despliegue gratuito con Render y Neon

La aplicación está publicada en [Render](https://short-url-cl.onrender.com) mediante un Web Service Docker gratuito con health check. La persistencia de producción utiliza una base PostgreSQL gratuita de Neon para evitar depender del sistema de archivos temporal de Render. El archivo `render.yaml` permite reproducir esa infraestructura.

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/JorgeOteiza/Short-url)

Antes de crear el Blueprint:

1. Crea un proyecto gratuito en Neon.
2. Copia su cadena de conexión y cambia el prefijo `postgresql://` por `postgresql+psycopg://`.
3. Crea el Blueprint de Render mediante el botón anterior.
4. Cuando Render solicite `DATABASE_URL`, pega la cadena modificada.
5. Comprueba que el servicio use el plan `Free` y el health check `/api/health`.

No guardes la cadena de conexión en Git ni en un archivo `VITE_*`. Render la solicita como secreto durante la creación inicial del Blueprint.

Si el servicio se crea desde una cuenta de GitHub conectada a Render, puede ejecutar automáticamente un nuevo despliegue cuando las comprobaciones de CI de `main` terminen correctamente. Los servicios creados desde una URL pública requieren un despliegue manual o un deploy hook. En el plan gratuito, el servicio puede suspenderse después de un periodo sin tráfico y tardar cerca de un minuto en responder a la primera visita.

## Operación

Cada solicitud genera una línea JSON en los logs del servicio con:

- ID de solicitud.
- Método y ruta.
- Estado HTTP.
- Duración en milisegundos.

Para comprobar la aplicación desde un monitor externo utiliza:

```text
GET https://short-url-cl.onrender.com/api/health
```

La respuesta saludable es:

```json
{
  "status": "ok",
  "database": "connected"
}
```

El workflow `Short URL recovery` de GitHub Actions comprueba este endpoint cada dos horas. Si detecta dos respuestas `503` con la cabecera `x-render-routing: hibernate-wake-error`, separadas por 75 segundos, solicita un nuevo despliegue mediante el secreto `RENDER_DEPLOY_HOOK_URL` y verifica la recuperación. También se puede ejecutar manualmente desde Actions.

Este mecanismo permite la hibernación normal y limita el consumo de horas gratuitas compartidas con otros servicios. GitHub puede retrasar o desactivar ejecuciones programadas en repositorios públicos sin actividad durante 60 días. El plan gratuito de Render sigue sujeto a interrupciones y límites de uso.

## Licencia

Distribuido bajo la licencia MIT. Consulta [LICENSE](LICENSE).
