import React, { useEffect, useState } from 'react';
import { useNavigate }                 from 'react-router-dom';
import { API, headersAuth }            from '../../api/config';

interface Props { tipo: 'terrestre' | 'maritimo'; }

const Productos: React.FC<Props> = ({ tipo }) => {
  const navegar                     = useNavigate();
  const [productos, setProductos]   = useState<any[]>([]);
  const [cargando,  setCargando]    = useState(true);
  const esTerrestre                 = tipo === 'terrestre';
  const endpoint                    = esTerrestre ? 'terrestres' : 'maritimos';
  const rutaNuevo                   = `/productos/${endpoint}/nuevo`;
  const titulo                      = esTerrestre ? '📦 Productos Terrestres' : '🚢 Productos Marítimos';

  const cargar = async () => {
    setCargando(true);
    try {
      const res  = await fetch(`${API.PRODUCTOS}/productos/${endpoint}`, { headers: headersAuth() });
      const data = await res.json();
      if (data.exito) setProductos(data.datos);
    } finally {
      setCargando(false);
    }
  };

  const eliminar = async (id: string) => {
    if (!confirm(`¿Eliminar producto ${id}?`)) return;
    await fetch(`${API.PRODUCTOS}/productos/${endpoint}/${id}`, { method:'DELETE', headers: headersAuth() });
    cargar();
  };

  useEffect(() => { cargar(); }, [tipo]);

  return (
    <div style={{ padding:'2rem', maxWidth:'1100px', margin:'0 auto' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem' }}>
        <div>
          <button onClick={() => navegar('/')} style={{ background:'none', border:'1px solid #ccc', padding:'0.3rem 0.8rem', borderRadius:'6px', marginRight:'0.5rem' }}>← Inicio</button>
          <span style={{ fontSize:'1.4rem', fontWeight:700, color:'#1a237e' }}>{titulo}</span>
        </div>
        <button onClick={() => navegar(rutaNuevo)} style={{ background:'#1a237e', color:'#fff', border:'none', padding:'0.6rem 1.2rem', borderRadius:'8px', fontWeight:600 }}>
          + Nuevo Producto
        </button>
      </div>

      {cargando && <p>⏳ Cargando productos...</p>}

      {!cargando && productos.length === 0 && (
        <div style={{ textAlign:'center', padding:'3rem', color:'#888' }}>
          <p>No hay productos registrados</p>
          <button onClick={() => navegar(rutaNuevo)} style={{ marginTop:'1rem', background:'#1a237e', color:'#fff', border:'none', padding:'0.6rem 1.5rem', borderRadius:'8px' }}>
            Registrar primer producto
          </button>
        </div>
      )}

      {productos.length > 0 && (
        <table style={{ width:'100%', borderCollapse:'collapse', background:'#fff', borderRadius:'8px', overflow:'hidden', boxShadow:'0 2px 8px rgba(0,0,0,0.08)' }}>
          <thead>
            <tr style={{ background:'#1a237e', color:'#fff' }}>
              {['ID','Nombre','Descripción','Categoría','Tipo','Acciones'].map(h => (
                <th key={h} style={{ padding:'0.8rem', textAlign:'left', fontSize:'0.85rem' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {productos.map((p, i) => (
              <tr key={p.id_producto} style={{ background: i%2===0 ? '#f9f9f9':'#fff' }}>
                <td style={{ padding:'0.7rem' }}>{p.id_producto}</td>
                <td style={{ padding:'0.7rem' }}>{p.nombre_producto}</td>
                <td style={{ padding:'0.7rem' }}>{p.descripcion}</td>
                <td style={{ padding:'0.7rem' }}>{p.categoria}</td>
                <td style={{ padding:'0.7rem' }}>{p.tipo_producto}</td>
                <td style={{ padding:'0.7rem' }}>
                  <button onClick={() => eliminar(p.id_producto)} style={{ background:'#c62828', color:'#fff', border:'none', padding:'0.3rem 0.7rem', borderRadius:'4px', fontSize:'0.8rem' }}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default Productos;