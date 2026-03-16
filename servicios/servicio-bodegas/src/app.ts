/**
 * Punto de entrada del Servicio de Bodegas y Puertos.
 */
import dotenv from 'dotenv';
dotenv.config();

import express       from 'express';
import cors          from 'cors';
import rutasBodegas  from './rutas/bodega.rutas';

const app    = express();
const PUERTO = process.env.PUERTO ?? 3004;

app.use(express.json());
app.use(cors({
  origin:         (process.env.ORIGENES_PERMITIDOS ?? 'http://localhost:3000').split(','),
  methods:        ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Bodegas y puertos comparten el mismo servicio en el mismo puerto
app.use('/api', rutasBodegas);

app.get('/salud', (_req, res) => {
  res.json({ estado: 'ok', servicio: 'servicio-bodegas', puerto: PUERTO });
});

app.use((_req, res) => {
  res.status(404).json({ exito: false, mensaje: 'Ruta no encontrada', datos: null });
});

app.listen(PUERTO, () => {
  console.log(`🚀 Servicio de Bodegas y Puertos corriendo en http://localhost:${PUERTO}`);
});

export default app;