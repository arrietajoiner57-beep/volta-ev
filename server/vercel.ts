import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Express } from 'express';
import { createApplication } from './application';
import { configInput } from './config';

let application: Promise<Express> | undefined;

function getApplication() {
  application ??= startApplication().catch(error => {
    application = undefined;
    throw error;
  });
  return application;
}

async function startApplication(): Promise<Express> {
  const config = configInput.safeParse(process.env);
  if (!config.success) {
    const fields = config.error.issues.map(issue => issue.path.join('.') || 'ADMIN_EMAIL/ADMIN_PASSWORD');
    throw new Error('Variables pendientes o inválidas: ' + fields.join(', '));
  }
  const { app } = await createApplication(config.data, true);
  return app.getHttpAdapter().getInstance() as Express;
}

export = async function handler(req: IncomingMessage, res: ServerResponse) {
  const url = new URL(req.url ?? '/', 'http://volta.local');
  const forwardedPath = url.searchParams.get('__volta_path');
  const path = /^\/api(?:\/|$)/.test(url.pathname) ? url.pathname : forwardedPath;
  if (!path || !/^\/api(?:\/|$)/.test(path) || /[?#\\]/.test(path)) {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: 'Ruta no encontrada.' }));
    return;
  }

  url.searchParams.delete('__volta_path');
  const query = url.searchParams.toString();
  req.url = query ? path + '?' + query : path;

  try {
    const expressApp = await getApplication();
    expressApp(req, res);
  } catch (error) {
    const message = error instanceof Error && error.message.startsWith('Variables pendientes o inválidas:')
      ? error.message
      : 'Revisa la conexión TLS y los permisos de MySQL.';
    const code = typeof error === 'object' && error !== null && 'code' in error ? String(error.code) : 'INIT';
    console.error('No se pudo iniciar Volta EV.', code, message);
    res.writeHead(503, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify({ message: 'El servicio de datos no está disponible.' }));
  }
};
