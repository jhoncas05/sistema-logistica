/**
 * Controlador de Bodegas y Puertos - CRUD completo.
 * Solo maneja HTTP — la lógica está en el servicio.
 */
import { Request, Response }   from 'express';
import { BodegaServicio }      from '../servicios/bodega.servicio';
import { BodegaRepositorio }   from '../repositorios/bodega.repositorio';

const bodegaServicio = new BodegaServicio(new BodegaRepositorio());

export class BodegaControlador {

  // ==================== BODEGAS ====================

  /** GET /api/bodegas */
  async obtenerTodasBodegas(_req: Request, res: Response): Promise<void> {
    try {
      const bodegas = await bodegaServicio.obtenerTodasBodegas();
      res.status(200).json({
        exito:   true,
        mensaje: `${bodegas.length} bodegas encontradas`,
        datos:   bodegas,
      });
    } catch (error: any) {
      res.status(500).json({ exito: false, mensaje: error.message, datos: null });
    }
  }

  /** GET /api/bodegas/:id */
  async obtenerBodegaPorId(req: Request, res: Response): Promise<void> {
    try {
      const bodega = await bodegaServicio.obtenerBodegaPorId(req.params.id);
      res.status(200).json({ exito: true, mensaje: 'Bodega encontrada', datos: bodega });
    } catch (error: any) {
      res.status(404).json({ exito: false, mensaje: error.message, datos: null });
    }
  }

  /** POST /api/bodegas */
  async crearBodega(req: Request, res: Response): Promise<void> {
    try {
      const bodega = await bodegaServicio.crearBodega(req.body);
      res.status(201).json({
        exito:   true,
        mensaje: `Bodega ${bodega.id_bodega} creada exitosamente`,
        datos:   bodega,
      });
    } catch (error: any) {
      res.status(400).json({ exito: false, mensaje: error.message, datos: null });
    }
  }

  /** PUT /api/bodegas/:id */
  async actualizarBodega(req: Request, res: Response): Promise<void> {
    try {
      const bodega = await bodegaServicio.actualizarBodega(req.params.id, req.body);
      res.status(200).json({ exito: true, mensaje: 'Bodega actualizada', datos: bodega });
    } catch (error: any) {
      const codigo = error.message.includes('no encontrada') ? 404 : 400;
      res.status(codigo).json({ exito: false, mensaje: error.message, datos: null });
    }
  }

  /** DELETE /api/bodegas/:id */
  async eliminarBodega(req: Request, res: Response): Promise<void> {
    try {
      await bodegaServicio.eliminarBodega(req.params.id);
      res.status(200).json({ exito: true, mensaje: 'Bodega eliminada', datos: null });
    } catch (error: any) {
      res.status(404).json({ exito: false, mensaje: error.message, datos: null });
    }
  }

  // ==================== PUERTOS ====================

  /** GET /api/puertos */
  async obtenerTodosPuertos(_req: Request, res: Response): Promise<void> {
    try {
      const puertos = await bodegaServicio.obtenerTodosPuertos();
      res.status(200).json({
        exito:   true,
        mensaje: `${puertos.length} puertos encontrados`,
        datos:   puertos,
      });
    } catch (error: any) {
      res.status(500).json({ exito: false, mensaje: error.message, datos: null });
    }
  }

  /** GET /api/puertos/:id */
  async obtenerPuertoPorId(req: Request, res: Response): Promise<void> {
    try {
      const puerto = await bodegaServicio.obtenerPuertoPorId(req.params.id);
      res.status(200).json({ exito: true, mensaje: 'Puerto encontrado', datos: puerto });
    } catch (error: any) {
      res.status(404).json({ exito: false, mensaje: error.message, datos: null });
    }
  }

  /** POST /api/puertos */
  async crearPuerto(req: Request, res: Response): Promise<void> {
    try {
      const puerto = await bodegaServicio.crearPuerto(req.body);
      res.status(201).json({
        exito:   true,
        mensaje: `Puerto ${puerto.id_puerto} creado exitosamente`,
        datos:   puerto,
      });
    } catch (error: any) {
      res.status(400).json({ exito: false, mensaje: error.message, datos: null });
    }
  }

  /** PUT /api/puertos/:id */
  async actualizarPuerto(req: Request, res: Response): Promise<void> {
    try {
      const puerto = await bodegaServicio.actualizarPuerto(req.params.id, req.body);
      res.status(200).json({ exito: true, mensaje: 'Puerto actualizado', datos: puerto });
    } catch (error: any) {
      const codigo = error.message.includes('no encontrado') ? 404 : 400;
      res.status(codigo).json({ exito: false, mensaje: error.message, datos: null });
    }
  }

  /** DELETE /api/puertos/:id */
  async eliminarPuerto(req: Request, res: Response): Promise<void> {
    try {
      await bodegaServicio.eliminarPuerto(req.params.id);
      res.status(200).json({ exito: true, mensaje: 'Puerto eliminado', datos: null });
    } catch (error: any) {
      res.status(404).json({ exito: false, mensaje: error.message, datos: null });
    }
  }
}