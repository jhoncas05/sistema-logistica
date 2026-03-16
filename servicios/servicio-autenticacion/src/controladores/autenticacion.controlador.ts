/**
 * Controlador de Autenticacion.
 * Unica responsabilidad: recibir la peticion HTTP, llamar al servicio
 * y enviar la respuesta apropiada con el codigo HTTP correcto.
 *
 * Codigos HTTP:
 *   200 → OK (login exitoso)
 *   201 → Created (registro exitoso, se creo un recurso)
 *   401 → Unauthorized (credenciales incorrectas)
 *   409 → Conflict (el correo ya esta registrado)
 *   422 → Unprocessable Entity (los datos no tienen el formato correcto)
 */
import { Request, Response }      from 'express';
import { AutenticacionServicio }  from '../servicios/autenticacion.servicio';
import { UsuarioRepositorio }     from '../repositorios/usuario.repositorio';

// Crear instancia del servicio con su dependencia (patron Composition Root)
const servicio = new AutenticacionServicio(new UsuarioRepositorio());

export class AutenticacionControlador {

  /** POST /api/auth/login — Iniciar sesion */
  async login(req: Request, res: Response): Promise<void> {
    try {
      const { correo, contrasena } = req.body;
      const resultado = await servicio.login({ correo, contrasena });

      res.status(200).json({
        exito:   true,
        mensaje: `Bienvenido al sistema, ${(resultado.usuario as any).nombre_usuario}`,
        datos:   resultado,
      });
    } catch (error: any) {
      res.status(401).json({
        exito:   false,
        mensaje: error.message ?? 'Error al iniciar sesion',
        datos:   null,
      });
    }
  }

  /** POST /api/auth/registro — Registrar nuevo usuario */
  async registrar(req: Request, res: Response): Promise<void> {
    try {
      const { nombre_usuario, correo, contrasena, rol } = req.body;
      const resultado = await servicio.registrar({ nombre_usuario, correo, contrasena, rol });

      res.status(201).json({
        exito:   true,
        mensaje: 'Usuario registrado exitosamente en el sistema',
        datos:   resultado,
      });
    } catch (error: any) {
      // Si el correo ya existe usamos 409 Conflict, de lo contrario 400 Bad Request
      const codigo = error.message.includes('ya existe') ? 409 : 400;
      res.status(codigo).json({
        exito:   false,
        mensaje: error.message ?? 'Error al registrar el usuario',
        datos:   null,
      });
    }
  }
}