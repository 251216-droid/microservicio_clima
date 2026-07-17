import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import cors from 'cors';
import { env } from './config/env';
import { climaRouter } from './routes/clima.routes';
import { ApiError } from './utils/ApiError';

const app = express();

app.use(cors({ origin: env.corsOrigin }));
app.use(express.json());

// Util para que el backend (o tu) pueda verificar rapido que el
// microservicio esta vivo antes de configurar MICROSERVICIO_CLIMA_URL.
app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use(climaRouter);

// Ruta no encontrada
app.use((_req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// Manejador de errores centralizado: cualquier ApiError lanzado en un
// controlador o servicio termina aqui y se responde SIEMPRE en JSON,
// tal como pide el contrato.
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof ApiError) {
    res.status(err.status).json({ error: err.message });
    return;
  }
  console.error(err);
  res.status(500).json({ error: 'Error interno del microservicio' });
});

app.listen(env.port, () => {
  console.log(`Microservicio de clima escuchando en el puerto ${env.port}`);
});
