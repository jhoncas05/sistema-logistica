/**
 * Controlador de Envíos - CRUD completo para terrestres y marítimos.
 * El id_usuario se obtiene del token JWT para relacionar cada envío
 * con el operador que lo registró.
 */
import { Request, Response }  from 'express';
import { EnvioServicio }      from '../servicios/envio.servicio';
import { EnvioRepositorio }   from '../repositorios/envio.repositorio';

const envioServicio = new EnvioServicio(new EnvioRepositorio());

export class EnvioControlador {

  // ==================== TERRESTRES ====================

  /** GET /api/envios/terrestres */
  async obtenerTodosTerrestre(_req: Request, res: Response): Promise<void> {
    try {
      const envios = await envioServicio.obtenerTodosTerrestre();
      res.status(200).json({
        exito:   true,
        mensaje: `${envios.length} envíos terrestres encontrados`,
        datos:   envios,
      });
    } catch (error: any) {
      res.status(500).json({ exito: false, mensaje: error.message, datos: null });
    }
  }

  /** GET /api/envios/terrestres/:id */
  async obtenerTerrestrePorId(req: Request, res: Response): Promise<void> {
    try {
      const envio = await envioServicio.obtenerTerrestrePorId(Number(req.params.id));
      res.status(200).json({ exito: true, mensaje: 'Envío terrestre encontrado', datos: envio });
    } catch (error: any) {
      res.status(404).json({ exito: false, mensaje: error.message, datos: null });
    }
  }

  /** POST /api/envios/terrestres */
  async crearTerrestre(req: Request, res: Response): Promise<void> {
    try {
      // El id_usuario viene del token JWT decodificado por el middleware
      const id_usuario = req.usuario.id_usuario;
      const envio      = await envioServicio.crearEnvioTerrestre(req.body, id_usuario);

      res.status(201).json({
        exito:   true,
        mensaje: `Envío terrestre creado. Número de guía: ${envio.numero_guia}`,
        datos:   envio,
      });
    } catch (error: any) {
      const codigo = error.message.includes('no existe') ? 404 : 400;
      res.status(codigo).json({ exito: false, mensaje: error.message, datos: null });
    }
  }

  /** PATCH /api/envios/terrestres/:id/estado */
  async actualizarEstadoTerrestre(req: Request, res: Response): Promise<void> {
    try {
      const envio = await envioServicio.actualizarEstadoTerrestre(
        Number(req.params.id),
        req.body.estado
      );
      res.status(200).json({ exito: true, mensaje: 'Estado actualizado', datos: envio });
    } catch (error: any) {
      const codigo = error.message.includes('no encontrado') ? 404 : 400;
      res.status(codigo).json({ exito: false, mensaje: error.message, datos: null });
    }
  }

  // ==================== MARITIMOS ====================

  /** GET /api/envios/maritimos */
  async obtenerTodosMaritimo(_req: Request, res: Response): Promise<void> {
    try {
      const envios = await envioServicio.obtenerTodosMaritimo();
      res.status(200).json({
        exito:   true,
        mensaje: `${envios.length} envíos marítimos encontrados`,
        datos:   envios,
      });
    } catch (error: any) {
      res.status(500).json({ exito: false, mensaje: error.message, datos: null });
    }
  }

  /** GET /api/envios/maritimos/:id */
  async obtenerMaritimoPorId(req: Request, res: Response): Promise<void> {
    try {
      const envio = await envioServicio.obtenerMaritimoPorId(Number(req.params.id));
      res.status(200).json({ exito: true, mensaje: 'Envío marítimo encontrado', datos: envio });
    } catch (error: any) {
      res.status(404).json({ exito: false, mensaje: error.message, datos: null });
    }
  }

  /** POST /api/envios/maritimos */
  async crearMaritimo(req: Request, res: Response): Promise<void> {
    try {
      const id_usuario = req.usuario.id_usuario;
      const envio      = await envioServicio.crearEnvioMaritimo(req.body, id_usuario);

      res.status(201).json({
        exito:   true,
        mensaje: `Envío marítimo creado. Número de guía: ${envio.numero_guia}`,
        datos:   envio,
      });
    } catch (error: any) {
      const codigo = error.message.includes('no existe') ? 404 : 400;
      res.status(codigo).json({ exito: false, mensaje: error.message, datos: null });
    }
  }

  /** PATCH /api/envios/maritimos/:id/estado */
  async actualizarEstadoMaritimo(req: Request, res: Response): Promise<void> {
    try {
      const envio = await envioServicio.actualizarEstadoMaritimo(
        Number(req.params.id),
        req.body.estado
      );
      res.status(200).json({ exito: true, mensaje: 'Estado actualizado', datos: envio });
    } catch (error: any) {
      const codigo = error.message.includes('no encontrado') ? 404 : 400;
      res.status(codigo).json({ exito: false, mensaje: error.message, datos: null });
    }
  }
}