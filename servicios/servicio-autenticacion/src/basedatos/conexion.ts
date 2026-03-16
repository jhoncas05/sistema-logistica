/**
 * Conexion a SQL Server.
 * Patron Singleton: una sola instancia del pool para todo el servicio.
 * Si intentamos conectar dos veces, devuelve la misma conexion existente.
 */
import dotenv from 'dotenv';
dotenv.config();
import sql from 'mssql';

// Configuracion de la conexion leida desde el archivo .env
const configuracion: sql.config = { 
  server:   process.env.BD_SERVIDOR   || 'localhost',
  database: process.env.BD_NOMBRE     || 'LogisticaDB',
  user:     process.env.BD_USUARIO    || 'sa',
  password: process.env.BD_CONTRASENA || 'Hola',
  options: {
    encrypt: false, // true solo si usas Azure
    trustServerCertificate: true, // necesario para desarrollo local
  },
  pool: {
    max: 10, // maximo 10 conexiones al mismo tiempo
    min: 0,
    idleTimeoutMillis: 30000, // cerrar conexiones inactivas despues de 30s
  },
};

// Variable que guarda la unica instancia del pool
let pool: sql.ConnectionPool | null = null;

/**
 * Retorna la conexion activa o crea una nueva si no existe.
 * Se llama al inicio de cada operacion a la base de datos.
 */
export const obtenerConexion = async (): Promise<sql.ConnectionPool> => {
  if (!pool) {
    try {
      pool = await sql.connect(configuracion);
      console.log('✅ Conexión a SQL Server establecida');
    } catch (error: any) {
      console.error('❌ Error conectando a SQL Server:', error.message);
      console.error('Configuración usada:', {
        servidor: configuracion.server,
        base: configuracion.database,
        usuario: configuracion.user,
        puerto: configuracion.port,
      });
      throw error;
    }
  }
  return pool;
};