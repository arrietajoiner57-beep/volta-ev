# Entrega en GitHub y Railway

## Subir el repositorio

1. En [GitHub](https://github.com/new), crea un repositorio vacío llamado `volta-ev`. La visibilidad debe permitir que tu instructor pueda revisar el código. Si es privado, concédele acceso desde la configuración del repositorio.
2. Extrae el ZIP y abre la carpeta `volta-ev` en VS Code. Ejecuta estos comandos. Reemplaza `TU_USUARIO` por tu usuario de GitHub.

```powershell
git init -b main
git add .
git status --short
git commit -m "Entrega Laboratorio 2 - Volta EV"
git remote add origin https://github.com/TU_USUARIO/volta-ev.git
git push -u origin main
```

Si Git pide identidad, configura tu nombre y correo y repite el commit. Antes del commit comprueba que aparezcan `.agents/`, `.github/`, `memory/` y `.env.example`. El archivo local `.env` queda ignorado. Abre **Actions** para ver la ejecución de la compilación y las pruebas.

## Crear el despliegue

1. En [Railway](https://railway.com/dashboard), crea un proyecto. Agrega el servicio **MySQL** desde **New** y conserva el nombre `MySQL`.
2. En el mismo proyecto agrega un servicio desde **GitHub Repo** y elige tu repositorio `volta-ev` y rama `main`. La raíz del repositorio contiene `Dockerfile` y `railway.toml`.
3. En **Variables** del servicio web, configura los valores de la tabla. Agrega la referencia a `MYSQL_URL` desde el selector de variables del servicio MySQL si tu servicio tiene otro nombre. Conserva la conexión privada del proyecto. Railway inyecta `PORT`.

| Variable del servicio web | Valor |
| --- | --- |
| `DATABASE_URL` | `${{MySQL.MYSQL_URL}}` |
| `JWT_SECRET` | Secreto nuevo, aleatorio, de mínimo 32 caracteres |
| `ADMIN_EMAIL` | Correo de usuario de administración para la demo |
| `ADMIN_PASSWORD` | Contraseña nueva de al menos 12 caracteres y máximo 72 bytes |
| `TRUST_PROXY` | `1` para el proxy del servicio Railway |

En tu terminal puedes generar valores aleatorios con Node.js. Ejecuta el comando una vez por cada secreto y copia cada resultado en Railway.

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

4. Aplica los cambios y espera a que el despliegue esté activo. La configuración comprueba `/api/health`. En el servicio web, abre **Settings → Networking → Public Networking → Generate Domain**.
5. Abre el dominio en incógnito. En la raíz debe aparecer Volta EV. En `/api/health` debe aparecer `{"status":"ok"}`. Navega al inventario, guarda una solicitud ficticia y verifica que aparezca en Administración. Comparte con el instructor los enlaces del repositorio y del dominio. Si pide probar el panel, comparte el acceso de demostración por separado del repositorio.

## Evidencia

| Elemento | Qué adjuntar |
| --- | --- |
| Código | URL de GitHub y commit de entrega |
| Aplicación | Dominio de Railway y resultado de `/api/health` |
| Funcionamiento | Ficha de un vehículo, solicitud ficticia y revisión en el panel |
| Créditos | Registro de iteraciones y consumo observado en la herramienta elegida |

Documentación de referencia. [GitHub](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github) · [Railway desde GitHub](https://docs.railway.com/quick-start) · [MySQL](https://docs.railway.com/databases/mysql) · [Healthchecks](https://docs.railway.com/deployments/healthchecks)
