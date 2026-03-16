import dotenv from 'dotenv';
dotenv.config();

import express   from 'express';
import cors      from 'cors';
import rutasAuth from './rutas/autenticacion.rutas';

const app    = express();
const PUERTO = process.env.PUERTO ?? 3001;

app.use(express.json());

// Manejo manual de CORS para garantizar que funcione en todos los puertos
app.use((req, res, next) => {
  const origen = req.headers.origin;
  const origenesPermitidos = [
    'http://localhost:3000',
    'http://localhost:3010',
    'http://localhost:3011',
    'http://localhost:3012',
    'http://localhost:3013',
    'http://localhost:3014',
  ];

  if (origen && origenesPermitidos.includes(origen)) {
    res.setHeader('Access-Control-Allow-Origin',  origen);
  }

  res.setHeader('Access-Control-Allow-Methods',  'GET, POST, PUT, DELETE, PATCH, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers',  'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Credentials', 'true');

  // Responder inmediatamente a las peticiones OPTIONS (preflight)
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
    return;
  }

  next();
});

app.use('/api/auth', rutasAuth);

app.get('/salud', (_req, res) => {
  res.json({ estado: 'ok', servicio: 'servicio-autenticacion' });
});

app.use((_req, res) => {
  res.status(404).json({ exito: false, mensaje: 'Ruta no encontrada', datos: null });
});

app.listen(PUERTO, () => {
  console.log(`🚀 Servicio de Autenticación corriendo en http://localhost:${PUERTO}`);
});

export default app;