# Publicar Volta EV en Vercel

Vercel sirve React y ejecuta la API NestJS bajo el mismo dominio. MySQL se aprovisiona por separado. El proyecto usa el Dockerfile para el modo de servidor y la configuración de Vercel para este despliegue.

## Actualizar tu repositorio existente

1. Extrae este ZIP en una carpeta aparte. Copia **el contenido** de su carpeta `volta-ev` dentro de la carpeta que ya subiste a GitHub. Acepta reemplazar los archivos que tengan el mismo nombre. La carpeta que ya está conectada a GitHub conserva su historial.
2. Abre esa carpeta existente en VS Code. Comprueba que `vercel.json`, `package.json`, `server/` y `web/` estén al mismo nivel. En PowerShell, ejecuta:

```powershell
git status --short
git add .
git commit -m "Configurar Volta EV para Vercel"
git push origin main
```

El archivo `.env.example` contiene valores locales de muestra. Coloca las credenciales de Vercel en su panel de variables.

## Configurar MySQL

Crea una base MySQL, por ejemplo en un servicio MySQL 8.4 administrado. El nombre, puerto, usuario y contraseña los entrega el proveedor. El servidor MySQL debe aceptar conexiones TLS desde Vercel y el usuario debe poder crear las tablas y ejecutar las consultas de la aplicación. Si el proveedor usa una autoridad certificadora privada, descarga el certificado CA y guárdalo en la variable indicada abajo. Para contraseñas con caracteres especiales, usa la URI que entrega el proveedor o codifica los caracteres reservados del usuario y contraseña dentro de la URI.

## Importar el proyecto en Vercel

1. En [Vercel](https://vercel.com/new), usa la cuenta GitHub dueña de `volta-ev` y haz clic en **Import**. Deja **Root Directory** en la raíz del repositorio y elige Node.js 22.x si el panel permite escoger la versión.
2. Usa **Other** como framework. El comando de compilación se lee de `vercel.json` y es `npm run build:vercel`. Deja desactivada la opción de sobrescribir **Output Directory**. La compilación genera `.vercel/output` con el sitio y la función.
3. Añade estas variables en **Environment Variables** para **Production** antes de desplegar. Si configuras Preview, usa ahí una base separada para las pruebas.

| Variable | Valor |
| --- | --- |
| `DATABASE_URL` | URI del proveedor, con formato `mysql://usuario:contraseña@host:puerto/base` |
| `JWT_SECRET` | Secreto aleatorio de al menos 32 caracteres |
| `ADMIN_EMAIL` | Correo de acceso al panel de esta demo |
| `ADMIN_PASSWORD` | Contraseña nueva de entre 12 caracteres y 72 bytes como máximo |
| `DATABASE_CA_PEM` | Opcional. Certificado CA en formato PEM si tu proveedor usa una CA privada |

La función activa TLS para conexiones MySQL a servidores externos. Usa certificados que correspondan al host de la URI. Puedes generar un secreto ejecutando `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` en PowerShell.

4. Pulsa **Deploy**. Cuando el despliegue termine, abre el dominio `vercel.app` y luego `/api/health`. La respuesta esperada es `{"status":"ok"}`.
5. En una ventana incógnita, abre `/inventario`, recarga esa misma ruta y guarda una cita con datos inventados como `alex@example.com`. Abre `/admin` para ver la solicitud. Entrega al instructor el enlace de GitHub y el dominio de Vercel.

Si `/api/health` responde 503, abre **Runtime Logs** en Vercel y comprueba las variables de producción, el certificado y la conectividad con MySQL. Si añades o corriges variables, vuelve a desplegar.

[Importación desde GitHub](https://vercel.com/docs/git/vercel-for-github) · [Configuración de compilación](https://vercel.com/docs/builds/configure-a-build) · [Funciones y archivos de despliegue](https://vercel.com/docs/build-output-api)
