import dotenv from 'dotenv';
dotenv.config();

import sql from 'mssql';

console.log('Variables leídas del .env:');
console.log('BD_SERVIDOR:  ', process.env.BD_SERVIDOR);
console.log('BD_NOMBRE:    ', process.env.BD_NOMBRE);
console.log('BD_USUARIO:   ', process.env.BD_USUARIO);
console.log('BD_CONTRASENA:', process.env.BD_CONTRASENA ? '***definida***' : 'NO DEFINIDA ❌');

const probar = async () => {
  try {
    await sql.connect({
      server:   process.env.BD_SERVIDOR   || 'localhost',
      database: process.env.BD_NOMBRE     || 'LogisticaDB',
      user:     process.env.BD_USUARIO    || 'sa',
      password: process.env.BD_CONTRASENA || '',
      port:     1433,
      options:  { encrypt: false, trustServerCertificate: true },
    });
    console.log('✅ Conexión exitosa');
    process.exit(0);
  } catch (e: any) {
    console.error('❌ Error:', e.message);
    process.exit(1);
  }
};

probar();