/**
 * Rutas CRUD de Bodegas y Puertos.
 * Todas protegidas con JWT.
 */
import { Router, Request, Response, NextFunction } from 'express';
import { body, validationResult }                  from 'express-validator';
import { BodegaControlador }                       from '../controladores/bodega.controlador';
import { autenticar }                              from '../middlewares/autenticacion.middleware';

const router      = Router();
const controlador = new BodegaControlador();

const verificarErrores = (req: Request, res: Response, next: NextFunction): void => {
  const errores = validationResult(req);
  if (!errores.isEmpty()) {
    res.status(422).json({ exito: false, mensaje: 'Datos inválidos', datos: errores.array() });
    return;
  }
  next();
};

const validacionesBodega = [
  body('direccion').notEmpty().withMessage('La dirección es requerida'),
  body('ciudad').notEmpty().withMessage('La ciudad es requerida'),
  body('departamento').notEmpty().withMessage('El departamento es requerido'),
  body('tarifa_base').isNumeric().withMessage('La tarifa base debe ser un número'),
  body('dias_entrega').isInt({ min: 1 }).withMessage('Los días de entrega deben ser mayor a 0'),
];

// ==================== BODEGAS ====================
router.get('/bodegas',
  autenticar,
  (req: Request, res: Response) => controlador.obtenerTodasBodegas(req, res)
);
router.get('/bodegas/:id',
  autenticar,
  (req: Request, res: Response) => controlador.obtenerBodegaPorId(req, res)
);
router.post('/bodegas',
  autenticar, validacionesBodega, verificarErrores,
  (req: Request, res: Response) => controlador.crearBodega(req, res)
);
router.put('/bodegas/:id',
  autenticar,
  (req: Request, res: Response) => controlador.actualizarBodega(req, res)
);
router.delete('/bodegas/:id',
  autenticar,
  (req: Request, res: Response) => controlador.eliminarBodega(req, res)
);

// ==================== PUERTOS ====================
router.get('/puertos',
  autenticar,
  (req: Request, res: Response) => controlador.obtenerTodosPuertos(req, res)
);
router.get('/puertos/:id',
  autenticar,
  (req: Request, res: Response) => controlador.obtenerPuertoPorId(req, res)
);
router.post('/puertos',
  autenticar, validacionesBodega, verificarErrores,
  (req: Request, res: Response) => controlador.crearPuerto(req, res)
);
router.put('/puertos/:id',
  autenticar,
  (req: Request, res: Response) => controlador.actualizarPuerto(req, res)
);
router.delete('/puertos/:id',
  autenticar,
  (req: Request, res: Response) => controlador.eliminarPuerto(req, res)
);

export default router;