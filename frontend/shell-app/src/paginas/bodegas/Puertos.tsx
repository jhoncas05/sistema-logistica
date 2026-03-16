import React, { useEffect, useState } from 'react';
import { useNavigate }                 from 'react-router-dom';
import { API, headersAuth }            from '../../api/config';

const Puertos: React.FC = () => {
  const navegar                 = useNavigate();
  const [puertos,  setPuertos]  = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);

  const cargar = async () => {
    setCargando(true);
    try {
      const res  = await fetch(`${API.BODEGAS}/puertos`, { headers: headersAuth() });
      const data = await res.json();
      if (data.exito) setPuertos(data.datos);
    } finally { setCargando(false); }
  };

  const eliminar = async (id: string) => {
    if (!confirm(`¿Eliminar puerto ${id}?`)) return;
    await fetch(`${API.BODEGAS}/puertos/${id}`, { method:'DELETE', headers: headersAuth() });
    cargar();
  };

  useEffect(() => { cargar(); }, []);

  return (
    <div style={{ padding:'2rem', maxWidth:'1100px', margin:'0 auto' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem' }}>
        <div>
          <button onClick={() => navegar('/')} style={{ background:'none', border:'1px solid #ccc', padding:'0.3rem 0.8rem', borderRadius:'6px', marginRight:'0.5rem' }}>← Inicio</button>
          <span style={{ fontSize:'1.4rem', fontWeight:700, color:'#1a237e' }}>⚓ Puertos Marítimos</span>
        </div>
        <button onClick={() => navegar('/puertos/nuevo')} style={{ background:'#1a237e', color:'#fff', border:'none', padding:'0.6rem 1.2rem', borderRadius:'8px', fontWeight:600 }}>
          + Nuevo Puerto
        </button>
      </div>

      {cargando && <p>⏳ Cargando puertos...</p>}

      {!cargando && puertos.length === 0 && (
        <div style={{ textAlign:'center', padding:'3rem', color:'#888' }}>
          <p>No hay puertos registrados</p>
          <button onClick={() => navegar('/puertos/nuevo')} style={{ marginTop:'1rem', background:'#1a237e', color:'#fff', border:'none', padding:'0.6rem 1.5rem', borderRadius:'8px' }}>
            Registrar primer puerto
          </button>
        </div>
      )}

      {puertos.length > 0 && (
        <table style={{ width:'100%', borderCollapse:'collapse', background:'#fff', borderRadius:'8px', overflow:'hidden', boxShadow:'0 2px 8px rgba(0,0,0,0.08)' }}>
          <thead>
            <tr style={{ background:'#1a237e', color:'#fff' }}>
              {['ID','Dirección','Ciudad','Departamento','Tarifa Base','Días Entrega','Acciones'].map(h => (
                <th key={h} style={{ padding:'0.8rem', textAlign:'left', fontSize:'0.85rem' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {puertos.map((p, i) => (
              <tr key={p.id_puerto} style={{ background: i%2===0 ? '#f9f9f9':'#fff' }}>
                <td style={{ padding:'0.7rem' }}>{p.id_puerto}</td>
                <td style={{ padding:'0.7rem' }}>{p.direccion}</td>
                <td style={{ padding:'0.7rem' }}>{p.ciudad}</td>
                <td style={{ padding:'0.7rem' }}>{p.departamento}</td>
                <td style={{ padding:'0.7rem' }}>${Number(p.tarifa_base).toLocaleString('es-CO')}</td>
                <td style={{ padding:'0.7rem' }}>{p.dias_entrega} día(s)</td>
                <td style={{ padding:'0.7rem' }}>
                  <button onClick={() => navegar(`/puertos/${p.id_puerto}`)} style={{ background:'#1976d2', color:'#fff', border:'none', padding:'0.3rem 0.7rem', borderRadius:'4px', marginRight:'0.4rem', fontSize:'0.8rem' }}>Editar</button>
                  <button onClick={() => eliminar(p.id_puerto)} style={{ background:'#c62828', color:'#fff', border:'none', padding:'0.3rem 0.7rem', borderRadius:'4px', fontSize:'0.8rem' }}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default Puertos;