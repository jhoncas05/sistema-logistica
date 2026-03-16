/**
 * Middleware de autenticacion JWT.
 * Se ejecuta ANTES del controlador en las rutas protegidas.
 * Si el token no es valido, corta la peticion y devuelve error.
 * Si es valido, agrega los datos del usuario al objeto "req" y continua.
 */
import { Request, Response, NextFunction } from 'express';
import { verificarToken } from '../utilidades/jwt.util';

// Ampliar el tipo Request de Express para incluir el campo "usuario"
declare global {
  namespace Express {
    interface Request {
      usuario?: any;
    }
  }
}

export const autenticar = (req: Request, res: Response, next: NextFunction): void => {
  // El token llega en el header como: "Authorization: Bearer eyJhbGc..."
  const encabezado = req.headers['authorization'];
  const token      = encabezado?.split(' ')[1]; // Tomar solo el token, sin "Bearer"

  if (!token) {
    res.status(401).json({
      exito:   false,
      mensaje: 'Se requiere token de autenticacion. Inicia sesion primero.',
      datos:   null,
    });
    return;
  }

  try {

    // Verificar y decodificar el token
    req.usuario = verificarToken(token);
    next(); // Token valido: continuar al controlador
    
  } catch {
    res.status(403).json({
      exito:   false,
      mensaje: 'Token invalido o expirado. Inicia sesion nuevamente.',
      datos:   null,
    });
  }
};