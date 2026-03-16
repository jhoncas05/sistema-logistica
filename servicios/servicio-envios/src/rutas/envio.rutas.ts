/**
 * Rutas del módulo de envíos.
 * Todas protegidas con JWT.
 */
import { Router, Request, Response, NextFunction } from 'express';
import { body, validationResult }                  from 'express-validator';
import { EnvioControlador }                        from '../controladores/envio.controlador';
import { autenticar }                              from '../middlewares/autenticacion.middleware';

const router      = Router();
const controlador = new EnvioControlador();

const verificarErrores = (req: Request, res: Response, next: NextFunction): void => {
  const errores = validationResult(req);
  if (!errores.isEmpty()) {
    res.status(422).json({ exito: false, mensaje: 'Datos inválidos', datos: errores.array() });
    return;
  }
  next();
};

const validacionesTerrestre = [
  body('id_cliente').notEmpty().withMessage('El id_cliente es requerido'),
  body('id_producto').notEmpty().withMessage('El id_producto es requerido'),
  body('cantidad_producto').isInt({ min: 1 }).withMessage('La cantidad debe ser mayor a 0'),
  body('id_bodega').notEmpty().withMessage('El id_bodega es requerido'),
  body('placa_vehiculo').notEmpty().withMessage('La placa del vehículo es requerida'),
];

const validacionesMaritimo = [
  body('id_cliente').notEmpty().withMessage('El id_cliente es requerido'),
  body('id_producto').notEmpty().withMessage('El id_producto es requerido'),
  body('cantidad_producto').isInt({ min: 1 }).withMessage('La cantidad debe ser mayor a 0'),
  body('id_puerto').notEmpty().withMessage('El id_puerto es requerido'),
  body('numero_flota').notEmpty().withMessage('El número de flota es requerido'),
];

// ==================== TERRESTRES ====================
router.get('/terrestres',
  autenticar,
  (req: Request, res: Response) => controlador.obtenerTodosTerrestre(req, res)
);
router.get('/terrestres/:id',
  autenticar,
  (req: Request, res: Response) => controlador.obtenerTerrestrePorId(req, res)
);
router.post('/terrestres',
  autenticar, validacionesTerrestre, verificarErrores,
  (req: Request, res: Response) => controlador.crearTerrestre(req, res)
);
router.patch('/terrestres/:id/estado',
  autenticar,
  (req: Request, res: Response) => controlador.actualizarEstadoTerrestre(req, res)
);

// ==================== MARITIMOS ====================
router.get('/maritimos',
  autenticar,
  (req: Request, res: Response) => controlador.obtenerTodosMaritimo(req, res)
);
router.get('/maritimos/:id',
  autenticar,
  (req: Request, res: Response) => controlador.obtenerMaritimoPorId(req, res)
);
router.post('/maritimos',
  autenticar, validacionesMaritimo, verificarErrores,
  (req: Request, res: Response) => controlador.crearMaritimo(req, res)
);
router.patch('/maritimos/:id/estado',
  autenticar,
  (req: Request, res: Response) => controlador.actualizarEstadoMaritimo(req, res)
);

export default router;