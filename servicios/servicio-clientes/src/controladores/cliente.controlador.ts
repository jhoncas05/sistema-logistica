/**
 * Controlador de Clientes - CRUD completo.
 * Solo maneja el ciclo HTTP: recibe request, llama al servicio, devuelve response.
 * Mapea errores de negocio a códigos HTTP apropiados.
 */
import { Request, Response }   from 'express';
import { ClienteServicio }     from '../servicios/cliente.servicio';
import { ClienteRepositorio }  from '../repositorios/cliente.repositorio';

// Instanciar el servicio con sus dependencias
const clienteServicio = new ClienteServicio(new ClienteRepositorio());

export class ClienteControlador {

  /** GET /api/clientes — Listar todos los clientes */
  async obtenerTodos(_req: Request, res: Response): Promise<void> {
    try {
      const clientes = await clienteServicio.obtenerTodos();
      res.status(200).json({
        exito:   true,
        mensaje: `${clientes.length} clientes encontrados`,
        datos:   clientes,
      });
    } catch (error: any) {
      res.status(500).json({
        exito:   false,
        mensaje: error.message ?? 'Error al obtener clientes',
        datos:   null,
      });
    }
  }

  /** GET /api/clientes/:id — Obtener un cliente por ID */
  async obtenerPorId(req: Request, res: Response): Promise<void> {
    try {
      const cliente = await clienteServicio.obtenerPorId(req.params.id as string);
      res.status(200).json({
        exito:   true,
        mensaje: 'Cliente encontrado',
        datos:   cliente,
      });
    } catch (error: any) {
      res.status(404).json({
        exito:   false,
        mensaje: error.message ?? 'Cliente no encontrado',
        datos:   null,
      });
    }
  }

  /** POST /api/clientes — Crear un nuevo cliente */
  async crear(req: Request, res: Response): Promise<void> {
    try {
      const cliente = await clienteServicio.crear(req.body);
      res.status(201).json({
        exito:   true,
        mensaje: `Cliente ${cliente.id_cliente} creado exitosamente`,
        datos:   cliente,
      });
    } catch (error: any) {
      // 409 Conflict si el documento ya está registrado
      const codigo = error.message.includes('Ya existe') ? 409 : 400;
      res.status(codigo).json({
        exito:   false,
        mensaje: error.message ?? 'Error al crear cliente',
        datos:   null,
      });
    }
  }

  /** PUT /api/clientes/:id — Actualizar un cliente */
  async actualizar(req: Request, res: Response): Promise<void> {
    try {
      const cliente = await clienteServicio.actualizar(req.params.id as string, req.body);
      res.status(200).json({
        exito:   true,
        mensaje: 'Cliente actualizado correctamente',
        datos:   cliente,
      });
    } catch (error: any) {
      const codigo = error.message.includes('no encontrado') ? 404 : 400;
      res.status(codigo).json({
        exito:   false,
        mensaje: error.message ?? 'Error al actualizar cliente',
        datos:   null,
      });
    }
  }

  /** DELETE /api/clientes/:id — Eliminar un cliente (soft delete) */
  async eliminar(req: Request, res: Response): Promise<void> {
    try {
      await clienteServicio.eliminar(req.params.id as string);
      res.status(200).json({
        exito:   true,
        mensaje: 'Cliente eliminado correctamente',
        datos:   null,
      });
    } catch (error: any) {
      res.status(404).json({
        exito:   false,
        mensaje: error.message ?? 'Error al eliminar cliente',
        datos:   null,
      });
    }
  }
}