/**
 * Rutas CRUD de Clientes.
 * Todas las rutas están protegidas con autenticación JWT.
 * Se validan los datos con express-validator antes de llegar al controlador.
 */
import { Router, Request, Response, NextFunction } from 'express';
import { body, validationResult }                  from 'express-validator';
import { ClienteControlador }                      from '../controladores/cliente.controlador';
import { autenticar }                              from '../middlewares/autenticacion.middleware';

const router      = Router();
const controlador = new ClienteControlador();

// Helper: si hay errores de validación, responde 422 y detiene la cadena
const verificarErrores = (req: Request, res: Response, next: NextFunction): void => {
  const errores = validationResult(req);
  if (!errores.isEmpty()) {
    res.status(422).json({
      exito:   false,
      mensaje: 'Datos inválidos en la solicitud',
      datos:   errores.array(),
    });
    return;
  }
  next();
};

// Validaciones para crear un cliente
const validacionesCrear = [
  body('razon_social')
    .notEmpty().withMessage('La razón social es requerida'),
  body('tipo_documento')
    .isIn(['Cedula', 'NIT', 'Pasaporte', 'RUT'])
    .withMessage('Tipo de documento inválido. Opciones: Cedula, NIT, Pasaporte, RUT'),
  body('numero_documento')
    .notEmpty().withMessage('El número de documento es requerido'),
  body('tipo_cliente')
    .isIn(['terrestre', 'maritimo', 'ambos'])
    .withMessage('Tipo de cliente inválido. Opciones: terrestre, maritimo, ambos'),
  body('telefono')
    .notEmpty().withMessage('El teléfono es requerido'),
  body('correo')
    .isEmail().withMessage('El correo electrónico no es válido'),
  body('direccion')
    .notEmpty().withMessage('La dirección es requerida'),
  body('ciudad')
    .notEmpty().withMessage('La ciudad es requerida'),
  body('departamento')
    .notEmpty().withMessage('El departamento es requerido'),
];

// GET    /api/clientes
router.get('/',
  autenticar,
  (req, res) => controlador.obtenerTodos(req, res)
);

// GET    /api/clientes/:id
router.get('/:id',
  autenticar,
  (req, res) => controlador.obtenerPorId(req, res)
);

// POST   /api/clientes
router.post('/',
  autenticar,
  validacionesCrear,
  verificarErrores,
  (req: Request, res: Response) => controlador.crear(req, res)
);

// PUT    /api/clientes/:id
router.put('/:id',
  autenticar,
  (req, res) => controlador.actualizar(req, res)
);

// DELETE /api/clientes/:id
router.delete('/:id',
  autenticar,
  (req, res) => controlador.eliminar(req, res)
);

export default router;