/**
 * Rutas CRUD de Productos terrestres y marítimos.
 * Todas las rutas están protegidas con JWT.
 */
import { Router, Request, Response, NextFunction } from 'express';
import { body, validationResult }                  from 'express-validator';
import { ProductoControlador }                     from '../controladores/producto.controlador';
import { autenticar }                              from '../middlewares/autenticacion.middleware';

const router      = Router();
const controlador = new ProductoControlador();

const verificarErrores = (req: Request, res: Response, next: NextFunction): void => {
  const errores = validationResult(req);
  if (!errores.isEmpty()) {
    res.status(422).json({ exito: false, mensaje: 'Datos inválidos', datos: errores.array() });
    return;
  }
  next();
};

const validacionesProducto = [
  body('nombre_producto').notEmpty().withMessage('El nombre del producto es requerido'),
  body('descripcion').notEmpty().withMessage('La descripción es requerida'),
  body('categoria').notEmpty().withMessage('La categoría es requerida'),
  body('tipo_producto').notEmpty().withMessage('El tipo de producto es requerido'),
];

// ==================== TERRESTRES ====================
router.get('/terrestres',
  autenticar,
  (req, res) => controlador.obtenerTodosTerrestre(req, res)
);
router.get('/terrestres/:id',
  autenticar,
  (req, res) => controlador.obtenerTerrestrePorId(req, res)
);
router.post('/terrestres',
  autenticar, validacionesProducto, verificarErrores,
  (req: Request, res: Response) => controlador.crearTerrestre(req, res)
);
router.put('/terrestres/:id',
  autenticar,
  (req, res) => controlador.actualizarTerrestre(req, res)
);
router.delete('/terrestres/:id',
  autenticar,
  (req, res) => controlador.eliminarTerrestre(req, res)
);

// ==================== MARITIMOS ====================
router.get('/maritimos',
  autenticar,
  (req, res) => controlador.obtenerTodosMaritimo(req, res)
);
router.get('/maritimos/:id',
  autenticar,
  (req, res) => controlador.obtenerMaritimoPorId(req, res)
);
router.post('/maritimos',
  autenticar, validacionesProducto, verificarErrores,
  (req: Request, res: Response) => controlador.crearMaritimo(req, res)
);
router.put('/maritimos/:id',
  autenticar,
  (req, res) => controlador.actualizarMaritimo(req, res)
);
router.delete('/maritimos/:id',
  autenticar,
  (req, res) => controlador.eliminarMaritimo(req, res)
);

export default router;