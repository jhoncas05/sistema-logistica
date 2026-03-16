/**
 * Repositorio de Productos.
 * Maneja dos tablas: ProductosTerrestres y ProductosMaritimos.
 * Todo el SQL está aquí — el servicio no sabe cómo se guardan los datos.
 */
import dotenv from 'dotenv';
dotenv.config();

import sql from 'mssql';
import {
  ProductoTerrestre, ProductoMaritimo,
  CrearProductoTerrestreDTO, CrearProductoMaritimoDTO,
  ActualizarProductoTerrestreDTO, ActualizarProductoMaritimoDTO,
} from '../modelos/producto.modelo';
import { obtenerConexion } from '../basedatos/conexion';

export class ProductoRepositorio {

  // ==================== PRODUCTOS TERRESTRES ====================

  /** Crea un producto terrestre nuevo */
  async crearTerrestre(datos: CrearProductoTerrestreDTO & { id_producto: string }): Promise<ProductoTerrestre> {
    const pool = await obtenerConexion();
    await pool.request()
      .input('id_producto',     sql.NVarChar(20),  datos.id_producto)
      .input('nombre_producto', sql.NVarChar(150), datos.nombre_producto)
      .input('descripcion',     sql.NVarChar(500), datos.descripcion)
      .input('categoria',       sql.NVarChar(100), datos.categoria)
      .input('tipo_producto',   sql.NVarChar(100), datos.tipo_producto)
      .query(`
        INSERT INTO ProductosTerrestres
          (id_producto, nombre_producto, descripcion, categoria, tipo_producto)
        VALUES
          (@id_producto, @nombre_producto, @descripcion, @categoria, @tipo_producto)
      `);
    return this.buscarTerrestrePorId(datos.id_producto) as Promise<ProductoTerrestre>;
  }

  /** Obtiene todos los productos terrestres activos */
  async obtenerTodosTerrestre(): Promise<ProductoTerrestre[]> {
    const pool      = await obtenerConexion();
    const resultado = await pool.request()
      .query('SELECT * FROM ProductosTerrestres WHERE activo = 1 ORDER BY fecha_creacion DESC');
    return resultado.recordset;
  }

  /** Busca un producto terrestre por ID */
  async buscarTerrestrePorId(id: string): Promise<ProductoTerrestre | null> {
    const pool      = await obtenerConexion();
    const resultado = await pool.request()
      .input('id', sql.NVarChar(20), id)
      .query('SELECT * FROM ProductosTerrestres WHERE id_producto = @id AND activo = 1');
    return resultado.recordset[0] ?? null;
  }

  /** Actualiza un producto terrestre */
  async actualizarTerrestre(id: string, datos: ActualizarProductoTerrestreDTO): Promise<ProductoTerrestre> {
    const pool    = await obtenerConexion();
    const campos  = Object.keys(datos).map(k => `${k} = @${k}`).join(', ');
    const request = pool.request().input('id', sql.NVarChar(20), id);
    for (const [clave, valor] of Object.entries(datos)) {
      request.input(clave, sql.NVarChar(500), valor as string);
    }
    await request.query(`UPDATE ProductosTerrestres SET ${campos} WHERE id_producto = @id`);
    return this.buscarTerrestrePorId(id) as Promise<ProductoTerrestre>;
  }

  /** Soft delete de producto terrestre */
  async eliminarTerrestre(id: string): Promise<void> {
    const pool = await obtenerConexion();
    await pool.request()
      .input('id', sql.NVarChar(20), id)
      .query('UPDATE ProductosTerrestres SET activo = 0 WHERE id_producto = @id');
  }

  /** Obtiene el último ID para saber qué sigue en la secuencia PRDT-XXX */
  async obtenerUltimoIdTerrestre(): Promise<string | null> {
    const pool      = await obtenerConexion();
    const resultado = await pool.request()
      .query('SELECT TOP 1 id_producto FROM ProductosTerrestres ORDER BY id_producto DESC');
    return resultado.recordset[0]?.id_producto ?? null;
  }

  // ==================== PRODUCTOS MARITIMOS ====================

  /** Crea un producto marítimo nuevo */
  async crearMaritimo(datos: CrearProductoMaritimoDTO & { id_producto: string }): Promise<ProductoMaritimo> {
    const pool = await obtenerConexion();
    await pool.request()
      .input('id_producto',     sql.NVarChar(20),  datos.id_producto)
      .input('nombre_producto', sql.NVarChar(150), datos.nombre_producto)
      .input('descripcion',     sql.NVarChar(500), datos.descripcion)
      .input('categoria',       sql.NVarChar(100), datos.categoria)
      .input('tipo_producto',   sql.NVarChar(100), datos.tipo_producto)
      .query(`
        INSERT INTO ProductosMaritimos
          (id_producto, nombre_producto, descripcion, categoria, tipo_producto)
        VALUES
          (@id_producto, @nombre_producto, @descripcion, @categoria, @tipo_producto)
      `);
    return this.buscarMaritimoPorId(datos.id_producto) as Promise<ProductoMaritimo>;
  }

  /** Obtiene todos los productos marítimos activos */
  async obtenerTodosMaritimo(): Promise<ProductoMaritimo[]> {
    const pool      = await obtenerConexion();
    const resultado = await pool.request()
      .query('SELECT * FROM ProductosMaritimos WHERE activo = 1 ORDER BY fecha_creacion DESC');
    return resultado.recordset;
  }

  /** Busca un producto marítimo por ID */
  async buscarMaritimoPorId(id: string): Promise<ProductoMaritimo | null> {
    const pool      = await obtenerConexion();
    const resultado = await pool.request()
      .input('id', sql.NVarChar(20), id)
      .query('SELECT * FROM ProductosMaritimos WHERE id_producto = @id AND activo = 1');
    return resultado.recordset[0] ?? null;
  }

  /** Actualiza un producto marítimo */
  async actualizarMaritimo(id: string, datos: ActualizarProductoMaritimoDTO): Promise<ProductoMaritimo> {
    const pool    = await obtenerConexion();
    const campos  = Object.keys(datos).map(k => `${k} = @${k}`).join(', ');
    const request = pool.request().input('id', sql.NVarChar(20), id);
    for (const [clave, valor] of Object.entries(datos)) {
      request.input(clave, sql.NVarChar(500), valor as string);
    }
    await request.query(`UPDATE ProductosMaritimos SET ${campos} WHERE id_producto = @id`);
    return this.buscarMaritimoPorId(id) as Promise<ProductoMaritimo>;
  }

  /** Soft delete de producto marítimo */
  async eliminarMaritimo(id: string): Promise<void> {
    const pool = await obtenerConexion();
    await pool.request()
      .input('id', sql.NVarChar(20), id)
      .query('UPDATE ProductosMaritimos SET activo = 0 WHERE id_producto = @id');
  }

  /** Obtiene el último ID para saber qué sigue en la secuencia PRDM-XXX */
  async obtenerUltimoIdMaritimo(): Promise<string | null> {
    const pool      = await obtenerConexion();
    const resultado = await pool.request()
      .query('SELECT TOP 1 id_producto FROM ProductosMaritimos ORDER BY id_producto DESC');
    return resultado.recordset[0]?.id_producto ?? null;
  }
}