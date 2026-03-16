/**
 * Repositorio de Clientes.
 * Todo el SQL está aquí. El servicio no sabe cómo se guardan los datos.
 * Usamos parámetros (@campo) en todos los queries para prevenir SQL Injection.
 */
import sql from 'mssql';
import { Cliente, CrearClienteDTO, ActualizarClienteDTO } from '../modelos/cliente.modelo';
import { obtenerConexion } from '../basedatos/conexion';

export class ClienteRepositorio {

  /** Crea un nuevo cliente en la base de datos */
  async crear(datos: CrearClienteDTO & { id_cliente: string }): Promise<Cliente> {
    const pool = await obtenerConexion();
    await pool.request()
      .input('id_cliente',       sql.NVarChar(20),  datos.id_cliente)
      .input('razon_social',     sql.NVarChar(200), datos.razon_social)
      .input('tipo_documento',   sql.NVarChar(20),  datos.tipo_documento)
      .input('numero_documento', sql.NVarChar(30),  datos.numero_documento)
      .input('tipo_cliente',     sql.NVarChar(20),  datos.tipo_cliente)
      .input('telefono',         sql.NVarChar(15),  datos.telefono)
      .input('correo',           sql.NVarChar(150), datos.correo)
      .input('direccion',        sql.NVarChar(255), datos.direccion)
      .input('ciudad',           sql.NVarChar(100), datos.ciudad)
      .input('departamento',     sql.NVarChar(100), datos.departamento)
      .query(`
        INSERT INTO Clientes
          (id_cliente, razon_social, tipo_documento, numero_documento,
           tipo_cliente, telefono, correo, direccion, ciudad, departamento)
        VALUES
          (@id_cliente, @razon_social, @tipo_documento, @numero_documento,
           @tipo_cliente, @telefono, @correo, @direccion, @ciudad, @departamento)
      `);

    // Retornar el cliente recién creado
    return this.buscarPorId(datos.id_cliente) as Promise<Cliente>;
  }

  /** Obtiene todos los clientes activos */
  async obtenerTodos(): Promise<Cliente[]> {
    const pool = await obtenerConexion();
    const resultado = await pool.request()
      .query('SELECT * FROM Clientes WHERE activo = 1 ORDER BY fecha_creacion DESC');
    return resultado.recordset;
  }

  /** Busca un cliente por su ID */
  async buscarPorId(id_cliente: string): Promise<Cliente | null> {
    const pool = await obtenerConexion();
    const resultado = await pool.request()
      .input('id', sql.NVarChar(20), id_cliente)
      .query('SELECT * FROM Clientes WHERE id_cliente = @id AND activo = 1');
    return resultado.recordset[0] ?? null;
  }

  /** Actualiza los datos de un cliente */
  async actualizar(id_cliente: string, datos: ActualizarClienteDTO): Promise<Cliente> {
    const pool = await obtenerConexion();

    // Construir el SET dinámico solo con los campos que llegaron
    const campos  = Object.keys(datos).map(k => `${k} = @${k}`).join(', ');
    const request = pool.request().input('id', sql.NVarChar(20), id_cliente);

    for (const [clave, valor] of Object.entries(datos)) {
      request.input(clave, sql.NVarChar(255), valor as string);
    }

    await request.query(`UPDATE Clientes SET ${campos} WHERE id_cliente = @id`);
    return this.buscarPorId(id_cliente) as Promise<Cliente>;
  }

  /**
   * Soft delete: no borramos el registro, lo marcamos como inactivo.
   * Esto preserva el historial de envíos relacionados con el cliente.
   */
  async eliminar(id_cliente: string): Promise<void> {
    const pool = await obtenerConexion();
    await pool.request()
      .input('id', sql.NVarChar(20), id_cliente)
      .query('UPDATE Clientes SET activo = 0 WHERE id_cliente = @id');
  }

  /** Verifica si ya existe un cliente con ese número de documento */
  async existePorDocumento(numero_documento: string): Promise<boolean> {
    const pool = await obtenerConexion();
    const resultado = await pool.request()
      .input('doc', sql.NVarChar(30), numero_documento)
      .query(`
        SELECT COUNT(1) AS total 
        FROM Clientes 
        WHERE numero_documento = @doc AND activo = 1
      `);
    return resultado.recordset[0].total > 0;
  }

  /** Obtiene el último ID para saber cuál sigue en la secuencia */
  async obtenerUltimoId(): Promise<string | null> {
    const pool = await obtenerConexion();
    const resultado = await pool.request()
      .query('SELECT TOP 1 id_cliente FROM Clientes ORDER BY id_cliente DESC');
    return resultado.recordset[0]?.id_cliente ?? null;
  }
}