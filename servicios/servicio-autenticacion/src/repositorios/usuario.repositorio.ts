/**
 * Repositorio de Usuarios.
 * Patron Repository: todo el codigo SQL esta encapsulado aqui.
 * El servicio no escribe queries, solo llama metodos como "buscarPorCorreo".
 * Si mañana cambiamos SQL Server por otro motor, solo cambiamos este archivo.
 */
import sql      from 'mssql';
import { Usuario, RegistroDTO } from '../modelos/usuario.modelo';
import { obtenerConexion }      from '../basedatos/conexion';

export class UsuarioRepositorio {

  /**
   * Busca un usuario activo por su correo electronico.
   * Retorna null si no existe — el servicio decide que hacer con eso.
   */
  async buscarPorCorreo(correo: string): Promise<Usuario | null> {
    const pool      = await obtenerConexion();
    const resultado = await pool.request()
      .input('correo', sql.NVarChar(150), correo)
      .query('SELECT * FROM Usuarios WHERE correo = @correo AND activo = 1');

    return resultado.recordset[0] ?? null;
  }

  /**
   * Busca un usuario por su ID numerico.
   * Util para validar el token JWT en cada peticion protegida.
   */
  async buscarPorId(id_usuario: number): Promise<Usuario | null> {
    const pool      = await obtenerConexion();
    const resultado = await pool.request()
      .input('id_usuario', sql.Int, id_usuario)
      .query('SELECT * FROM Usuarios WHERE id_usuario = @id_usuario AND activo = 1');

    return resultado.recordset[0] ?? null;
  }

  /**
   * Inserta un usuario nuevo en la base de datos.
   * La contrasena ya llega hasheada desde el servicio — nunca texto plano.
   * Retorna el ID generado automaticamente por SQL Server.
   */
  async crear(datos: Omit<RegistroDTO, 'contrasena'> & { contrasena_hash: string }): Promise<number> {
    const pool      = await obtenerConexion();
    const resultado = await pool.request()
      .input('nombre_usuario',  sql.NVarChar(100), datos.nombre_usuario)
      .input('correo',          sql.NVarChar(150), datos.correo)
      .input('contrasena_hash', sql.NVarChar(255), datos.contrasena_hash)
      .input('rol',             sql.NVarChar(50),  datos.rol ?? 'operador')
      .query(`
        INSERT INTO Usuarios (nombre_usuario, correo, contrasena_hash, rol)
        OUTPUT INSERTED.id_usuario
        VALUES (@nombre_usuario, @correo, @contrasena_hash, @rol)
      `);

    return resultado.recordset[0].id_usuario;
  }

  /**
   * Verifica si ya hay un usuario registrado con ese correo.
   * Usada antes de crear un usuario para evitar duplicados.
   */
  async existePorCorreo(correo: string): Promise<boolean> {
    const pool      = await obtenerConexion();
    const resultado = await pool.request()
      .input('correo', sql.NVarChar(150), correo)
      .query('SELECT COUNT(1) AS total FROM Usuarios WHERE correo = @correo');

    return resultado.recordset[0].total > 0;
  }
}