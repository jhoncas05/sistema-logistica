/**
 * Utilidades para manejo de tokens JWT.
 * Centralizamos aqui la logica de generacion y verificacion
 * para no repetir codigo en otros archivos.
 */
import jwt from 'jsonwebtoken';
import { JwtPayload } from '../modelos/usuario.modelo';

// Leer la clave secreta del archivo .env
const JWT_SECRETO     = process.env.JWT_SECRETO     || 'clave_por_defecto';
const JWT_EXPIRA_EN = process.env.JWT_EXPIRA_EN || '8h';

/**
 * Genera un token JWT firmado con los datos del usuario.
 * El token expira en 8 horas (una jornada de trabajo).
 */
export const generarToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, JWT_SECRETO, {
    expiresIn: JWT_EXPIRA_EN,
  } as jwt.SignOptions);
};

/**
 * Verifica que un token JWT sea valido y lo decodifica.
 * Si el token esta vencido o fue manipulado, lanza una excepcion.
 */
export const verificarToken = (token: string): JwtPayload => {
  return jwt.verify(token, JWT_SECRETO) as JwtPayload;
};