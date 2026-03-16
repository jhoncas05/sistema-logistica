/**
 * Definicion de rutas del modulo de autenticacion.
 * Conecta: URL del endpoint → validaciones → controlador
 * express-validator revisa que los datos del body sean correctos
 * antes de que lleguen al controlador.
 */
import { Router, Request, Response, NextFunction } from 'express';
import { body, validationResult }                  from 'express-validator';
import { AutenticacionControlador }                from '../controladores/autenticacion.controlador';

const enrutador    = Router();
const controlador  = new AutenticacionControlador();

// Funcion helper: si hay errores de validacion, responde 422 y detiene la peticion
const revisarErrores = (req: Request, res: Response, next: NextFunction): void => {
  const errores = validationResult(req);
  if (!errores.isEmpty()) {
    res.status(422).json({
      exito:   false,
      mensaje: 'Los datos enviados tienen errores de formato',
      datos:   errores.array(),
    });
    return;
  }
  next();
};

// POST /api/auth/login
enrutador.post(
  '/login',
  [
    body('correo')
      .isEmail()
      .withMessage('El correo electronico no tiene un formato valido'),
    body('contrasena')
      .notEmpty()
      .withMessage('La contrasena no puede estar vacia'),
  ],
  revisarErrores,
  (req: Request, res: Response) => controlador.login(req, res)
);

// POST /api/auth/registro
enrutador.post(
  '/registro',
  [
    body('nombre_usuario')
      .notEmpty()
      .withMessage('El nombre de usuario es requerido'),
    body('correo')
      .isEmail()
      .withMessage('El correo electronico no tiene un formato valido'),
    body('contrasena')
      .isLength({ min: 4 })
      .withMessage('La contrasena debe tener minimo 4 caracteres'),
  ],
  revisarErrores,
  (req: Request, res: Response) => controlador.registrar(req, res)
);

export default enrutador;