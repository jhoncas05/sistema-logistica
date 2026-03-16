/**
 * Repositorio de Bodegas y Puertos.
 * Todo el SQL está aquí separado del servicio.
 * Maneja las tablas Bodegas y Puertos de la BD.
 */
import dotenv from 'dotenv';
dotenv.config();

import sql from 'mssql';
import {
  Bodega, Puerto,
  CrearBodegaDTO, CrearPuertoDTO,
  ActualizarBodegaDTO, ActualizarPuertoDTO,
} from '../modelos/bodega.modelo';
import { obtenerConexion } from '../basedatos/conexion';

export class BodegaRepositorio {

  // ==================== BODEGAS ====================

  /** Crea una bodega nueva */
  async crearBodega(datos: CrearBodegaDTO & { id_bodega: string }): Promise<Bodega> {
    const pool = await obtenerConexion();
    await pool.request()
      .input('id_bodega',    sql.NVarChar(20),  datos.id_bodega)
      .input('direccion',    sql.NVarChar(255), datos.direccion)
      .input('ciudad',       sql.NVarChar(100), datos.ciudad)
      .input('departamento', sql.NVarChar(100), datos.departamento)
      .input('tarifa_base',  sql.Decimal(10,2), datos.tarifa_base)
      .input('dias_entrega', sql.Int,           datos.dias_entrega)
      .query(`
        INSERT INTO Bodegas
          (id_bodega, direccion, ciudad, departamento, tarifa_base, dias_entrega)
        VALUES
          (@id_bodega, @direccion, @ciudad, @departamento, @tarifa_base, @dias_entrega)
      `);
    return this.buscarBodegaPorId(datos.id_bodega) as Promise<Bodega>;
  }

  /** Obtiene todas las bodegas activas */
  async obtenerTodasBodegas(): Promise<Bodega[]> {
    const pool      = await obtenerConexion();
    const resultado = await pool.request()
      .query('SELECT * FROM Bodegas WHERE activo = 1 ORDER BY id_bodega ASC');
    return resultado.recordset;
  }

  /** Busca una bodega por ID */
  async buscarBodegaPorId(id: string): Promise<Bodega | null> {
    const pool      = await obtenerConexion();
    const resultado = await pool.request()
      .input('id', sql.NVarChar(20), id)
      .query('SELECT * FROM Bodegas WHERE id_bodega = @id AND activo = 1');
    return resultado.recordset[0] ?? null;
  }

  /** Actualiza una bodega */
  async actualizarBodega(id: string, datos: ActualizarBodegaDTO): Promise<Bodega> {
    const pool    = await obtenerConexion();
    const campos  = Object.keys(datos).map(k => `${k} = @${k}`).join(', ');
    const request = pool.request().input('id', sql.NVarChar(20), id);
    for (const [clave, valor] of Object.entries(datos)) {
      request.input(clave, sql.NVarChar(255), String(valor));
    }
    await request.query(`UPDATE Bodegas SET ${campos} WHERE id_bodega = @id`);
    return this.buscarBodegaPorId(id) as Promise<Bodega>;
  }

  /** Soft delete de bodega */
  async eliminarBodega(id: string): Promise<void> {
    const pool = await obtenerConexion();
    await pool.request()
      .input('id', sql.NVarChar(20), id)
      .query('UPDATE Bodegas SET activo = 0 WHERE id_bodega = @id');
  }

  /** Obtiene el último ID para la secuencia BOD-XXX */
  async obtenerUltimoIdBodega(): Promise<string | null> {
    const pool      = await obtenerConexion();
    const resultado = await pool.request()
      .query('SELECT TOP 1 id_bodega FROM Bodegas ORDER BY id_bodega DESC');
    return resultado.recordset[0]?.id_bodega ?? null;
  }

  // ==================== PUERTOS ====================

  /** Crea un puerto nuevo */
  async crearPuerto(datos: CrearPuertoDTO & { id_puerto: string }): Promise<Puerto> {
    const pool = await obtenerConexion();
    await pool.request()
      .input('id_puerto',    sql.NVarChar(20),  datos.id_puerto)
      .input('direccion',    sql.NVarChar(255), datos.direccion)
      .input('ciudad',       sql.NVarChar(100), datos.ciudad)
      .input('departamento', sql.NVarChar(100), datos.departamento)
      .input('tarifa_base',  sql.Decimal(10,2), datos.tarifa_base)
      .input('dias_entrega', sql.Int,           datos.dias_entrega)
      .query(`
        INSERT INTO Puertos
          (id_puerto, direccion, ciudad, departamento, tarifa_base, dias_entrega)
        VALUES
          (@id_puerto, @direccion, @ciudad, @departamento, @tarifa_base, @dias_entrega)
      `);
    return this.buscarPuertoPorId(datos.id_puerto) as Promise<Puerto>;
  }

  /** Obtiene todos los puertos activos */
  async obtenerTodosPuertos(): Promise<Puerto[]> {
    const pool      = await obtenerConexion();
    const resultado = await pool.request()
      .query('SELECT * FROM Puertos WHERE activo = 1 ORDER BY id_puerto ASC');
    return resultado.recordset;
  }

  /** Busca un puerto por ID */
  async buscarPuertoPorId(id: string): Promise<Puerto | null> {
    const pool      = await obtenerConexion();
    const resultado = await pool.request()
      .input('id', sql.NVarChar(20), id)
      .query('SELECT * FROM Puertos WHERE id_puerto = @id AND activo = 1');
    return resultado.recordset[0] ?? null;
  }

  /** Actualiza un puerto */
  async actualizarPuerto(id: string, datos: ActualizarPuertoDTO): Promise<Puerto> {
    const pool    = await obtenerConexion();
    const campos  = Object.keys(datos).map(k => `${k} = @${k}`).join(', ');
    const request = pool.request().input('id', sql.NVarChar(20), id);
    for (const [clave, valor] of Object.entries(datos)) {
      request.input(clave, sql.NVarChar(255), String(valor));
    }
    await request.query(`UPDATE Puertos SET ${campos} WHERE id_puerto = @id`);
    return this.buscarPuertoPorId(id) as Promise<Puerto>;
  }

  /** Soft delete de puerto */
  async eliminarPuerto(id: string): Promise<void> {
    const pool = await obtenerConexion();
    await pool.request()
      .input('id', sql.NVarChar(20), id)
      .query('UPDATE Puertos SET activo = 0 WHERE id_puerto = @id');
  }

  /** Obtiene el último ID para la secuencia PRT-XXX */
  async obtenerUltimoIdPuerto(): Promise<string | null> {
    const pool      = await obtenerConexion();
    const resultado = await pool.request()
      .query('SELECT TOP 1 id_puerto FROM Puertos ORDER BY id_puerto DESC');
    return resultado.recordset[0]?.id_puerto ?? null;
  }
}