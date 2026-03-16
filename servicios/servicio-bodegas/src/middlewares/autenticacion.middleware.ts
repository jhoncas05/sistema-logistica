/**
 * Middleware de autenticación JWT.
 * Verifica el token antes de ejecutar cualquier controlador protegido.
 */
import dotenv from 'dotenv';
dotenv.config();

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

declare global {
  namespace Express {
    interface Request {
      usuario?: any;
    }
  }
}

export const autenticar = (req: Request, res: Response, next: NextFunction): void => {
  const encabezado = req.headers['authorization'];
  const token      = encabezado?.split(' ')[1];

  if (!token) {
    res.status(401).json({
      exito:   false,
      mensaje: 'Se requiere token de autenticación',
      datos:   null,
    });
    return;
  }

  try {
    const secreto = process.env.JWT_SECRETO || 'secreto_fallback';
    req.usuario   = jwt.verify(token, secreto);
    next();
  } catch {
    res.status(403).json({
      exito:   false,
      mensaje: 'Token inválido o expirado. Inicia sesión nuevamente.',
      datos:   null,
    });
  }
};