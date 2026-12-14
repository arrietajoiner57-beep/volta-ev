import 'reflect-metadata';
import { access } from 'node:fs/promises';
import { resolve } from 'node:path';
import { Module } from '@nestjs/common';
import { APP_GUARD, NestFactory } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import express, { type NextFunction, type Request, type Response } from 'express';
import helmet from 'helmet';
import { DataSource } from 'typeorm';
import { AdminAuth, AdminGuard } from './auth';
import { CONFIG, type Config } from './config';
import { AdminController, PublicController } from './controllers';
import { AppointmentRow, LeadRow, VehicleRow } from './entities';
import { InitialInventory1770000000000 } from './migration';
import { Dealership } from './service';

async function migrate(db: DataSource) {
  const runner = db.createQueryRunner();
  await runner.connect();
  try {
    const [row] = await runner.query("SELECT GET_LOCK('volta_ev_migrations', 20) AS acquired");
    if (Number(row.acquired) !== 1) throw new Error('No fue posible bloquear las migraciones.');
    try { await db.runMigrations({ transaction: 'none' }); }
    finally { await runner.query("SELECT RELEASE_LOCK('volta_ev_migrations')"); }
  } finally {
    await runner.release();
  }
}

export async function createApplication(config: Config, serverless = false) {
  const safe = helmet({
    contentSecurityPolicy: {
      directives: {
        'font-src': ["'self'", 'https://fonts.gstatic.com'],
        'style-src': ["'self'", 'https://fonts.googleapis.com'],
        'img-src': ["'self'", 'data:'],
        'upgrade-insecure-requests': null,
      },
    },
  });
  const docsHeaders = helmet({ contentSecurityPolicy: {
    directives: { 'upgrade-insecure-requests': null },
  } });

  const dbHost = new URL(config.DATABASE_URL).hostname;
  const loopback = dbHost === '127.0.0.1' || dbHost === 'localhost' || dbHost === '[::1]';
  const tlsEnabled = config.DATABASE_TLS === '1' || (serverless && !loopback);
  const privateDatabase = loopback || dbHost.endsWith('.railway.internal');
  const dataSource = new DataSource({
    type: 'mysql', url: config.DATABASE_URL, charset: 'utf8mb4',
    entities: [VehicleRow, AppointmentRow, LeadRow], migrations: [InitialInventory1770000000000],
    synchronize: false, connectTimeout: 10_000,
    ssl: tlsEnabled ? {
      rejectUnauthorized: true,
      verifyIdentity: true,
      ca: config.DATABASE_CA_PEM?.replace(/\\n/g, '\n'),
    } : undefined,
    extra: { allowPublicKeyRetrieval: !tlsEnabled && privateDatabase },
    ...(serverless ? { poolSize: 4 } : {}),
  });
  await dataSource.initialize();
  try {
    await migrate(dataSource);

    @Module({
      imports: [
        JwtModule.register({
          secret: config.JWT_SECRET,
          signOptions: { expiresIn: '30m', issuer: 'volta-ev', audience: 'volta-ev-admin', algorithm: 'HS256' },
          verifyOptions: { issuer: 'volta-ev', audience: 'volta-ev-admin', algorithms: ['HS256'] },
        }),
        ThrottlerModule.forRoot([{ limit: 120, ttl: 60_000 }]),
      ],
      controllers: [PublicController, AdminController],
      providers: [
        { provide: DataSource, useValue: dataSource },
        { provide: CONFIG, useValue: config },
        { provide: APP_GUARD, useClass: ThrottlerGuard },
        Dealership, AdminAuth, AdminGuard,
      ],
    })
    class App {}

    const app = await NestFactory.create<NestExpressApplication>(App, { bodyParser: false, abortOnError: false });
    app.setGlobalPrefix('api');
    if (config.TRUST_PROXY === '1') app.set('trust proxy', 1);
    app.use((req: Request, res: Response, next: NextFunction) => {
      if (/^\/api\/(admin|auth)(\/|$)/.test(req.path)) res.setHeader('Cache-Control', 'no-store');
      return (req.path.startsWith('/api/docs') ? docsHeaders : safe)(req, res, next);
    });
    app.use(express.json({ limit: '16kb' }));
    const web = resolve(__dirname, '../web');
    const index = resolve(web, 'index.html');
    const hasWeb = !serverless && await access(index).then(() => true, () => false);
    if (hasWeb) {
      app.use(express.static(web, { index: false }));
      app.use((req: Request, res: Response, next: NextFunction) => {
        if (req.method !== 'GET' || /^\/api(\/|$)/.test(req.path) || req.path.includes('.')) return next();
        res.sendFile(index);
      });
    }
    const descriptor = new DocumentBuilder()
      .setTitle('Volta EV').setDescription('API del concesionario académico. Usa datos ficticios.')
      .setVersion('1.0').addBearerAuth().build();
    SwaggerModule.setup('api/docs', app, () => SwaggerModule.createDocument(app, descriptor), {
      swaggerOptions: { persistAuthorization: false },
    });
    await app.init();
    return {
      app,
      close: async () => {
        await app.close();
        await dataSource.destroy();
      },
    };
  } catch (error) {
    await dataSource.destroy();
    throw error;
  }
}

