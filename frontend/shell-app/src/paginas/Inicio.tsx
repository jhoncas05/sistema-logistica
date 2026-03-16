import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth }     from '../contextos/AutenticacionContexto';

const Inicio: React.FC = () => {
  const { usuario } = useAuth();
  const navegar     = useNavigate();

  const modulos = [
    { icono: '👥', titulo: 'Clientes',             desc: 'Registrar y gestionar clientes',         ruta: '/clientes',          color: '#e8f5e9', borde: '#4caf50' },
    { icono: '📦', titulo: 'Productos Terrestres', desc: 'Catálogo de productos terrestres',       ruta: '/productos/terrestres', color: '#fff3e0', borde: '#ff9800' },
    { icono: '🚢', titulo: 'Productos Marítimos',  desc: 'Catálogo de productos marítimos',        ruta: '/productos/maritimos',  color: '#e3f2fd', borde: '#2196f3' },
    { icono: '🏭', titulo: 'Bodegas',              desc: 'Registro de bodegas terrestres',         ruta: '/bodegas',           color: '#fce4ec', borde: '#e91e63' },
    { icono: '⚓', titulo: 'Puertos',             desc: 'Registro de puertos marítimos',          ruta: '/puertos',           color: '#f3e5f5', borde: '#9c27b0' },
    { icono: '🚚', titulo: 'Gestionar Envíos',     desc: 'Crear envíos terrestres y marítimos',   ruta: '/envios',            color: '#e8eaf6', borde: '#3f51b5' },
  ];

  return (
    <div style={{ padding: '2rem', maxWidth: '1100px', margin: '0 auto' }}>
      <h1 style={{ color: '#1a237e', marginBottom: '0.3rem' }}>
        Hola, {usuario?.nombre_usuario} 👋
      </h1>
      <p style={{ color: '#888', marginBottom: '2rem' }}>
        Sistema de Gestión Logística — Barranquilla
      </p>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px,1fr))',
        gap: '1.5rem',
      }}>
        {modulos.map(m => (
          <div
            key={m.ruta}
            onClick={() => navegar(m.ruta)}
            style={{
              background: m.color, border: `2px solid ${m.borde}`,
              borderRadius: '12px', padding: '1.5rem', cursor: 'pointer',
              transition: 'transform 0.2s',
            }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.transform = 'translateY(-4px)'}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'}
          >
            <div style={{ fontSize: '2.5rem', marginBottom: '0.8rem' }}>{m.icono}</div>
            <h3 style={{ fontSize: '1rem', marginBottom: '0.4rem' }}>{m.titulo}</h3>
            <p style={{ fontSize: '0.85rem', color: '#666' }}>{m.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Inicio;