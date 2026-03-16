/**
 * Conexión a SQL Server - Patrón Singleton.
 * dotenv.config() primero para que las variables estén disponibles.
 */
import dotenv from 'dotenv';
dotenv.config();

import sql from 'mssql';

const configuracion: sql.config = {
  server:   process.env.BD_SERVIDOR   || 'localhost',
  database: process.env.BD_NOMBRE     || 'LogisticaDB',
  user:     process.env.BD_USUARIO    || 'sa',
  password: process.env.BD_CONTRASENA || '',
  port:     1433,
  options: {
    encrypt:                false,
    trustServerCertificate: true,
    enableArithAbort:       true,
  },
  pool: {
    max:               10,
    min:               0,
    idleTimeoutMillis: 30000,
  },
  connectionTimeout: 30000,
  requestTimeout:    30000,
};

let pool: sql.ConnectionPool | null = null;

export const obtenerConexion = async (): Promise<sql.ConnectionPool> => {
  if (!pool) {
    try {
      pool = await sql.connect(configuracion);
      console.log('✅ Conexión a SQL Server establecida');
    } catch (error: any) {
      console.error('❌ Error conectando a SQL Server:', error.message);
      throw error;
    }
  }
  return pool;
};