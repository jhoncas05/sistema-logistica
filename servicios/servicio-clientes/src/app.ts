/**
 * Punto de entrada del Servicio de Clientes.
 * dotenv.config() debe ser lo primero para que el .env
 * esté disponible cuando se importa la conexión a BD.
 */
import dotenv from 'dotenv';
dotenv.config();

import express        from 'express';
import cors           from 'cors';
import rutasClientes  from './rutas/cliente.rutas';

const app    = express();
const PUERTO = process.env.PUERTO ?? 3002;

app.use(express.json());
app.use(cors({
  origin:         (process.env.ORIGENES_PERMITIDOS ?? 'http://localhost:3000').split(','),
  methods:        ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use('/api/clientes', rutasClientes);

// Health check
app.get('/salud', (_req, res) => {
  res.json({ estado: 'ok', servicio: 'servicio-clientes', puerto: PUERTO });
});

// Ruta no encontrada
app.use((_req, res) => {
  res.status(404).json({
    exito:   false,
    mensaje: 'Ruta no encontrada',
    datos:   null,
  });
});

app.listen(PUERTO, () => {
  console.log(`🚀 Servicio de Clientes corriendo en http://localhost:${PUERTO}`);
});

export default app;