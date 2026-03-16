/**
 * Punto de entrada del Servicio de Envíos.
 */
import dotenv from 'dotenv';
dotenv.config();

import express      from 'express';
import cors         from 'cors';
import rutasEnvios  from './rutas/envio.rutas';

const app    = express();
const PUERTO = process.env.PUERTO ?? 3005;

app.use(express.json());
app.use(cors({
  origin:         (process.env.ORIGENES_PERMITIDOS ?? 'http://localhost:3000').split(','),
  methods:        ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use('/api/envios', rutasEnvios);

app.get('/salud', (_req, res) => {
  res.json({ estado: 'ok', servicio: 'servicio-envios', puerto: PUERTO });
});

app.use((_req, res) => {
  res.status(404).json({ exito: false, mensaje: 'Ruta no encontrada', datos: null });
});

app.listen(PUERTO, () => {
  console.log(`🚀 Servicio de Envíos corriendo en http://localhost:${PUERTO}`);
});

export default app;