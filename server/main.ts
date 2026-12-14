import { createApplication } from './application';
import { configInput, type Config } from './config';

async function start(config: Config) {
  const { app, close } = await createApplication(config);
  try {
    await app.listen(config.PORT, '0.0.0.0');
  } catch (error) {
    await close();
    throw error;
  }
  process.once('SIGTERM', () => void close());
  process.once('SIGINT', () => void close());
}

const config = configInput.safeParse(process.env);
if (!config.success) {
  console.error('Configuración inválida. Revisa .env.example:', config.error.issues.map(issue => issue.path.join('.') || issue.message).join(', '));
  process.exitCode = 1;
} else {
  start(config.data).catch(error => {
    const code = typeof error === 'object' && error !== null && 'code' in error ? String(error.code) : 'INIT';
    console.error('No se pudo iniciar Volta EV. Revisa MySQL, permisos de migración y puerto.', code);
    process.exitCode = 1;
  });
}
