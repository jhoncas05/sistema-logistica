/**
 * Controlador de Productos - CRUD completo para terrestres y marítimos.
 * Solo maneja HTTP — toda la lógica está en el servicio.
 */
import { Request, Response }     from 'express';
import { ProductoServicio }      from '../servicios/producto.servicio';
import { ProductoRepositorio }   from '../repositorios/producto.repositorio';

const productoServicio = new ProductoServicio(new ProductoRepositorio());

export class ProductoControlador {

  // ==================== TERRESTRES ====================

  /** GET /api/productos/terrestres */
  async obtenerTodosTerrestre(_req: Request, res: Response): Promise<void> {
    try {
      const productos = await productoServicio.obtenerTodosTerrestre();
      res.status(200).json({
        exito:   true,
        mensaje: `${productos.length} productos terrestres encontrados`,
        datos:   productos,
      });
    } catch (error: any) {
      res.status(500).json({ exito: false, mensaje: error.message, datos: null });
    }
  }

  /** GET /api/productos/terrestres/:id */
  async obtenerTerrestrePorId(req: Request, res: Response): Promise<void> {
    try {
      const producto = await productoServicio.obtenerTerrestrePorId(req.params.id);
      res.status(200).json({ exito: true, mensaje: 'Producto terrestre encontrado', datos: producto });
    } catch (error: any) {
      res.status(404).json({ exito: false, mensaje: error.message, datos: null });
    }
  }

  /** POST /api/productos/terrestres */
  async crearTerrestre(req: Request, res: Response): Promise<void> {
    try {
      const producto = await productoServicio.crearTerrestre(req.body);
      res.status(201).json({
        exito:   true,
        mensaje: `Producto terrestre ${producto.id_producto} creado exitosamente`,
        datos:   producto,
      });
    } catch (error: any) {
      res.status(400).json({ exito: false, mensaje: error.message, datos: null });
    }
  }

  /** PUT /api/productos/terrestres/:id */
  async actualizarTerrestre(req: Request, res: Response): Promise<void> {
    try {
      const producto = await productoServicio.actualizarTerrestre(req.params.id, req.body);
      res.status(200).json({ exito: true, mensaje: 'Producto terrestre actualizado', datos: producto });
    } catch (error: any) {
      const codigo = error.message.includes('no encontrado') ? 404 : 400;
      res.status(codigo).json({ exito: false, mensaje: error.message, datos: null });
    }
  }

  /** DELETE /api/productos/terrestres/:id */
  async eliminarTerrestre(req: Request, res: Response): Promise<void> {
    try {
      await productoServicio.eliminarTerrestre(req.params.id);
      res.status(200).json({ exito: true, mensaje: 'Producto terrestre eliminado', datos: null });
    } catch (error: any) {
      res.status(404).json({ exito: false, mensaje: error.message, datos: null });
    }
  }

  // ==================== MARITIMOS ====================

  /** GET /api/productos/maritimos */
  async obtenerTodosMaritimo(_req: Request, res: Response): Promise<void> {
    try {
      const productos = await productoServicio.obtenerTodosMaritimo();
      res.status(200).json({
        exito:   true,
        mensaje: `${productos.length} productos marítimos encontrados`,
        datos:   productos,
      });
    } catch (error: any) {
      res.status(500).json({ exito: false, mensaje: error.message, datos: null });
    }
  }

  /** GET /api/productos/maritimos/:id */
  async obtenerMaritimoPorId(req: Request, res: Response): Promise<void> {
    try {
      const producto = await productoServicio.obtenerMaritimoPorId(req.params.id);
      res.status(200).json({ exito: true, mensaje: 'Producto marítimo encontrado', datos: producto });
    } catch (error: any) {
      res.status(404).json({ exito: false, mensaje: error.message, datos: null });
    }
  }

  /** POST /api/productos/maritimos */
  async crearMaritimo(req: Request, res: Response): Promise<void> {
    try {
      const producto = await productoServicio.crearMaritimo(req.body);
      res.status(201).json({
        exito:   true,
        mensaje: `Producto marítimo ${producto.id_producto} creado exitosamente`,
        datos:   producto,
      });
    } catch (error: any) {
      res.status(400).json({ exito: false, mensaje: error.message, datos: null });
    }
  }

  /** PUT /api/productos/maritimos/:id */
  async actualizarMaritimo(req: Request, res: Response): Promise<void> {
    try {
      const producto = await productoServicio.actualizarMaritimo(req.params.id, req.body);
      res.status(200).json({ exito: true, mensaje: 'Producto marítimo actualizado', datos: producto });
    } catch (error: any) {
      const codigo = error.message.includes('no encontrado') ? 404 : 400;
      res.status(codigo).json({ exito: false, mensaje: error.message, datos: null });
    }
  }

  /** DELETE /api/productos/maritimos/:id */
  async eliminarMaritimo(req: Request, res: Response): Promise<void> {
    try {
      await productoServicio.eliminarMaritimo(req.params.id);
      res.status(200).json({ exito: true, mensaje: 'Producto marítimo eliminado', datos: null });
    } catch (error: any) {
      res.status(404).json({ exito: false, mensaje: error.message, datos: null });
    }
  }
}