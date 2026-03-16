import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contextos/AutenticacionContexto';

const BarraNavegacion: React.FC = () => {
  const { usuario, cerrarSesion } = useAuth();
  const navegar                   = useNavigate();
  const ubicacion                 = useLocation();
  const [menuAbierto, setMenu]    = useState(false);

  const estaActivo = (ruta: string) =>
    ruta === '/' ? ubicacion.pathname === '/' : ubicacion.pathname.startsWith(ruta);

  const items = [
    { label: '🏠 Inicio',    ruta: '/' },
    { label: '👥 Clientes',  ruta: '/clientes' },
    { label: '📦 Productos', ruta: '/productos' },
    { label: '🏭 Bodegas',   ruta: '/bodegas' },
    { label: '⚓ Puertos',   ruta: '/puertos' },
    { label: '🚚 Envíos',    ruta: '/envios' },
  ];

  return (
    <nav style={{
      background:     '#1a237e',
      padding:        '0 2rem',
      display:        'flex',
      alignItems:     'center',
      justifyContent: 'space-between',
      height:         '60px',
      boxShadow:      '0 2px 8px rgba(0,0,0,0.3)',
      position:       'sticky',
      top:            0,
      zIndex:         100,
    }}>
      <span
        onClick={() => navegar('/')}
        style={{ color: '#fff', fontWeight: 700, fontSize: '1rem', cursor: 'pointer' }}
      >
        🚢 LogísticaBarranquilla
      </span>

      <div style={{ display: 'flex', gap: '0.2rem' }}>
        {items.map(item => (
          <button
            key={item.ruta}
            onClick={() => navegar(item.ruta)}
            style={{
              background:   estaActivo(item.ruta) ? '#3949ab' : 'transparent',
              color:        '#fff',
              border:       'none',
              padding:      '0.4rem 0.8rem',
              borderRadius: '6px',
              fontSize:     '0.82rem',
              fontWeight:   estaActivo(item.ruta) ? 700 : 400,
            }}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <span style={{ color: '#c5cae9', fontSize: '0.85rem' }}>
          👤 {usuario?.nombre_usuario}
        </span>
        <button
          onClick={cerrarSesion}
          style={{
            background: '#c62828', color: '#fff', border: 'none',
            padding: '0.4rem 0.9rem', borderRadius: '6px', fontSize: '0.82rem',
          }}
        >
          Salir
        </button>
      </div>
    </nav>
  );
};

export default BarraNavegacion;