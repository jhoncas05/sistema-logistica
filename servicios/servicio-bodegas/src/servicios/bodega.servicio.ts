/**
 * Servicio de Bodegas y Puertos - Lógica de negocio.
 * Genera IDs automáticos:
 *   Bodegas → BOD-001, BOD-002, BOD-003...
 *   Puertos → PRT-001, PRT-002, PRT-003...
 */
import { BodegaRepositorio } from '../repositorios/bodega.repositorio';
import {
  Bodega, Puerto,
  CrearBodegaDTO, CrearPuertoDTO,
  ActualizarBodegaDTO, ActualizarPuertoDTO,
} from '../modelos/bodega.modelo';

export class BodegaServicio {

  constructor(private readonly repositorio: BodegaRepositorio) {}

  // ---- Generadores de ID ----

  private async generarIdBodega(): Promise<string> {
    const ultimo = await this.repositorio.obtenerUltimoIdBodega();
    if (!ultimo) return 'BOD-001';
    const numero = parseInt(ultimo.replace('BOD-', ''), 10) + 1;
    return `BOD-${String(numero).padStart(3, '0')}`;
  }

  private async generarIdPuerto(): Promise<string> {
    const ultimo = await this.repositorio.obtenerUltimoIdPuerto();
    if (!ultimo) return 'PRT-001';
    const numero = parseInt(ultimo.replace('PRT-', ''), 10) + 1;
    return `PRT-${String(numero).padStart(3, '0')}`;
  }

  // ==================== BODEGAS ====================

  async crearBodega(datos: CrearBodegaDTO): Promise<Bodega> {
    const id_bodega = await this.generarIdBodega();
    return this.repositorio.crearBodega({ ...datos, id_bodega });
  }

  async obtenerTodasBodegas(): Promise<Bodega[]> {
    return this.repositorio.obtenerTodasBodegas();
  }

  async obtenerBodegaPorId(id: string): Promise<Bodega> {
    const bodega = await this.repositorio.buscarBodegaPorId(id);
    if (!bodega) throw new Error(`Bodega ${id} no encontrada`);
    return bodega;
  }

  async actualizarBodega(id: string, datos: ActualizarBodegaDTO): Promise<Bodega> {
    await this.obtenerBodegaPorId(id);
    return this.repositorio.actualizarBodega(id, datos);
  }

  async eliminarBodega(id: string): Promise<void> {
    await this.obtenerBodegaPorId(id);
    await this.repositorio.eliminarBodega(id);
  }

  // ==================== PUERTOS ====================

  async crearPuerto(datos: CrearPuertoDTO): Promise<Puerto> {
    const id_puerto = await this.generarIdPuerto();
    return this.repositorio.crearPuerto({ ...datos, id_puerto });
  }

  async obtenerTodosPuertos(): Promise<Puerto[]> {
    return this.repositorio.obtenerTodosPuertos();
  }

  async obtenerPuertoPorId(id: string): Promise<Puerto> {
    const puerto = await this.repositorio.buscarPuertoPorId(id);
    if (!puerto) throw new Error(`Puerto ${id} no encontrado`);
    return puerto;
  }

  async actualizarPuerto(id: string, datos: ActualizarPuertoDTO): Promise<Puerto> {
    await this.obtenerPuertoPorId(id);
    return this.repositorio.actualizarPuerto(id, datos);
  }

  async eliminarPuerto(id: string): Promise<void> {
    await this.obtenerPuertoPorId(id);
    await this.repositorio.eliminarPuerto(id);
  }
}