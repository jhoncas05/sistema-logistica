/**
 * Repositorio de Envíos.
 * Maneja las tablas EnviosTerrestres y EnviosMaritimos.
 * También consulta Bodegas y Puertos para obtener tarifas y días de entrega.
 */
import dotenv from 'dotenv';
dotenv.config();

import sql from 'mssql';
import { EnvioTerrestre, EnvioMaritimo } from '../modelos/envio.modelo';
import { obtenerConexion }               from '../basedatos/conexion';

export class EnvioRepositorio {

  /**
   * Verifica si un numero_guia ya existe en CUALQUIERA de las dos tablas.
   * Es importante revisar ambas para garantizar unicidad global.
   */
  async existeNumeroGuia(numero_guia: string): Promise<boolean> {
    const pool      = await obtenerConexion();
    const resultado = await pool.request()
      .input('guia', sql.NVarChar(10), numero_guia)
      .query(`
        SELECT COUNT(1) AS total FROM (
          SELECT numero_guia FROM EnviosTerrestres WHERE numero_guia = @guia
          UNION ALL
          SELECT numero_guia FROM EnviosMaritimos  WHERE numero_guia = @guia
        ) AS combinado
      `);
    return resultado.recordset[0].total > 0;
  }

  /**
   * Obtiene tarifa_base y dias_entrega de una bodega.
   * El servicio usa estos datos para calcular precio y fecha de entrega.
   */
  async obtenerDatosBodega(id_bodega: string): Promise<{ tarifa_base: number; dias_entrega: number } | null> {
    const pool      = await obtenerConexion();
    const resultado = await pool.request()
      .input('id', sql.NVarChar(20), id_bodega)
      .query('SELECT tarifa_base, dias_entrega FROM Bodegas WHERE id_bodega = @id AND activo = 1');
    return resultado.recordset[0] ?? null;
  }

  /**
   * Obtiene tarifa_base y dias_entrega de un puerto.
   */
  async obtenerDatosPuerto(id_puerto: string): Promise<{ tarifa_base: number; dias_entrega: number } | null> {
    const pool      = await obtenerConexion();
    const resultado = await pool.request()
      .input('id', sql.NVarChar(20), id_puerto)
      .query('SELECT tarifa_base, dias_entrega FROM Puertos WHERE id_puerto = @id AND activo = 1');
    return resultado.recordset[0] ?? null;
  }

  /** Crea un envío terrestre y retorna el registro completo */
  async crearTerrestre(
    datos: Omit<EnvioTerrestre, 'id_envio' | 'fecha_registro' | 'estado' | 'fecha_creacion'>
  ): Promise<EnvioTerrestre> {
    const pool      = await obtenerConexion();
    const resultado = await pool.request()
      .input('numero_guia',       sql.NVarChar(10),  datos.numero_guia)
      .input('id_cliente',        sql.NVarChar(20),  datos.id_cliente)
      .input('id_producto',       sql.NVarChar(20),  datos.id_producto)
      .input('cantidad_producto', sql.Int,           datos.cantidad_producto)
      .input('fecha_entrega',     sql.Date,          datos.fecha_entrega)
      .input('id_bodega',         sql.NVarChar(20),  datos.id_bodega)
      .input('precio_envio',      sql.Decimal(10,2), datos.precio_envio)
      .input('descuento',         sql.Decimal(10,2), datos.descuento)
      .input('precio_final',      sql.Decimal(10,2), datos.precio_final)
      .input('placa_vehiculo',    sql.NVarChar(7),   datos.placa_vehiculo)
      .input('id_usuario',        sql.Int,           datos.id_usuario)
      .query(`
        INSERT INTO EnviosTerrestres
          (numero_guia, id_cliente, id_producto, cantidad_producto,
           fecha_entrega, id_bodega, precio_envio, descuento, precio_final,
           placa_vehiculo, id_usuario)
        OUTPUT INSERTED.*
        VALUES
          (@numero_guia, @id_cliente, @id_producto, @cantidad_producto,
           @fecha_entrega, @id_bodega, @precio_envio, @descuento, @precio_final,
           @placa_vehiculo, @id_usuario)
      `);
    return resultado.recordset[0];
  }

  /** Crea un envío marítimo y retorna el registro completo */
  async crearMaritimo(
    datos: Omit<EnvioMaritimo, 'id_envio' | 'fecha_registro' | 'estado' | 'fecha_creacion'>
  ): Promise<EnvioMaritimo> {
    const pool      = await obtenerConexion();
    const resultado = await pool.request()
      .input('numero_guia',       sql.NVarChar(10),  datos.numero_guia)
      .input('id_cliente',        sql.NVarChar(20),  datos.id_cliente)
      .input('id_producto',       sql.NVarChar(20),  datos.id_producto)
      .input('cantidad_producto', sql.Int,           datos.cantidad_producto)
      .input('fecha_entrega',     sql.Date,          datos.fecha_entrega)
      .input('id_puerto',         sql.NVarChar(20),  datos.id_puerto)
      .input('precio_envio',      sql.Decimal(10,2), datos.precio_envio)
      .input('descuento',         sql.Decimal(10,2), datos.descuento)
      .input('precio_final',      sql.Decimal(10,2), datos.precio_final)
      .input('numero_flota',      sql.NVarChar(9),   datos.numero_flota)
      .input('id_usuario',        sql.Int,           datos.id_usuario)
      .query(`
        INSERT INTO EnviosMaritimos
          (numero_guia, id_cliente, id_producto, cantidad_producto,
           fecha_entrega, id_puerto, precio_envio, descuento, precio_final,
           numero_flota, id_usuario)
        OUTPUT INSERTED.*
        VALUES
          (@numero_guia, @id_cliente, @id_producto, @cantidad_producto,
           @fecha_entrega, @id_puerto, @precio_envio, @descuento, @precio_final,
           @numero_flota, @id_usuario)
      `);
    return resultado.recordset[0];
  }

  /** Obtiene todos los envíos terrestres */
  async obtenerTodosTerrestre(): Promise<EnvioTerrestre[]> {
    const pool      = await obtenerConexion();
    const resultado = await pool.request()
      .query('SELECT * FROM EnviosTerrestres ORDER BY fecha_creacion DESC');
    return resultado.recordset;
  }

  /** Obtiene todos los envíos marítimos */
  async obtenerTodosMaritimo(): Promise<EnvioMaritimo[]> {
    const pool      = await obtenerConexion();
    const resultado = await pool.request()
      .query('SELECT * FROM EnviosMaritimos ORDER BY fecha_creacion DESC');
    return resultado.recordset;
  }

  /** Busca un envío terrestre por ID */
  async buscarTerrestrePorId(id_envio: number): Promise<EnvioTerrestre | null> {
    const pool      = await obtenerConexion();
    const resultado = await pool.request()
      .input('id', sql.Int, id_envio)
      .query('SELECT * FROM EnviosTerrestres WHERE id_envio = @id');
    return resultado.recordset[0] ?? null;
  }

  /** Busca un envío marítimo por ID */
  async buscarMaritimoPorId(id_envio: number): Promise<EnvioMaritimo | null> {
    const pool      = await obtenerConexion();
    const resultado = await pool.request()
      .input('id', sql.Int, id_envio)
      .query('SELECT * FROM EnviosMaritimos WHERE id_envio = @id');
    return resultado.recordset[0] ?? null;
  }

  /** Actualiza el estado de un envío terrestre */
  async actualizarEstadoTerrestre(id_envio: number, estado: string): Promise<EnvioTerrestre> {
    const pool = await obtenerConexion();
    await pool.request()
      .input('id',     sql.Int,          id_envio)
      .input('estado', sql.NVarChar(50), estado)
      .query('UPDATE EnviosTerrestres SET estado = @estado WHERE id_envio = @id');
    return this.buscarTerrestrePorId(id_envio) as Promise<EnvioTerrestre>;
  }

  /** Actualiza el estado de un envío marítimo */
  async actualizarEstadoMaritimo(id_envio: number, estado: string): Promise<EnvioMaritimo> {
    const pool = await obtenerConexion();
    await pool.request()
      .input('id',     sql.Int,          id_envio)
      .input('estado', sql.NVarChar(50), estado)
      .query('UPDATE EnviosMaritimos SET estado = @estado WHERE id_envio = @id');
    return this.buscarMaritimoPorId(id_envio) as Promise<EnvioMaritimo>;
  }
}