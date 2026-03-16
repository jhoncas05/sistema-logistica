import React, { useEffect, useState } from 'react';
import { useNavigate }                 from 'react-router-dom';
import { API, headersAuth }            from '../../api/config';

interface Cliente {
  id_cliente: string; razon_social: string; tipo_documento: string;
  numero_documento: string; tipo_cliente: string; telefono: string;
  correo: string; ciudad: string; departamento: string;
}

const Clientes: React.FC = () => {
  const navegar              = useNavigate();
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error,    setError]    = useState('');

  const cargarClientes = async () => {
    try {
      const res  = await fetch(`${API.CLIENTES}/clientes`, { headers: headersAuth() });
      const data = await res.json();
      if (!data.exito) throw new Error(data.mensaje);
      setClientes(data.datos);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  const eliminar = async (id: string) => {
    if (!confirm(`¿Eliminar cliente ${id}?`)) return;
    try {
      await fetch(`${API.CLIENTES}/clientes/${id}`, { method: 'DELETE', headers: headersAuth() });
      cargarClientes();
    } catch (err: any) {
      alert(err.message);
    }
  };

  useEffect(() => { cargarClientes(); }, []);

  return (
    <div style={{ padding: '2rem', maxWidth: '1100px', margin: '0 auto' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem' }}>
        <div>
          <button onClick={() => navegar('/')} style={{ background:'none', border:'1px solid #ccc', padding:'0.3rem 0.8rem', borderRadius:'6px', marginRight:'1rem' }}>← Inicio</button>
          <span style={{ fontSize:'1.4rem', fontWeight:700, color:'#1a237e' }}>👥 Clientes</span>
        </div>
        <button onClick={() => navegar('/clientes/nuevo')} style={{ background:'#1a237e', color:'#fff', border:'none', padding:'0.6rem 1.2rem', borderRadius:'8px', fontWeight:600 }}>
          + Nuevo Cliente
        </button>
      </div>

      {cargando && <p>⏳ Cargando clientes...</p>}
      {error    && <p style={{ color:'red' }}>❌ {error}</p>}

      {!cargando && clientes.length === 0 && (
        <div style={{ textAlign:'center', padding:'3rem', color:'#888' }}>
          <p style={{ fontSize:'1.1rem' }}>No hay clientes registrados</p>
          <button onClick={() => navegar('/clientes/nuevo')} style={{ marginTop:'1rem', background:'#1a237e', color:'#fff', border:'none', padding:'0.6rem 1.5rem', borderRadius:'8px' }}>
            Registrar primer cliente
          </button>
        </div>
      )}

      {clientes.length > 0 && (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width:'100%', borderCollapse:'collapse', background:'#fff', borderRadius:'8px', overflow:'hidden', boxShadow:'0 2px 8px rgba(0,0,0,0.08)' }}>
            <thead>
              <tr style={{ background:'#1a237e', color:'#fff' }}>
                {['ID','Razón Social','Tipo Doc','Documento','Tipo','Teléfono','Ciudad','Acciones'].map(h => (
                  <th key={h} style={{ padding:'0.8rem', textAlign:'left', fontSize:'0.85rem' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {clientes.map((c, i) => (
                <tr key={c.id_cliente} style={{ background: i % 2 === 0 ? '#f9f9f9' : '#fff' }}>
                  <td style={{ padding:'0.7rem' }}>{c.id_cliente}</td>
                  <td style={{ padding:'0.7rem' }}>{c.razon_social}</td>
                  <td style={{ padding:'0.7rem' }}>{c.tipo_documento}</td>
                  <td style={{ padding:'0.7rem' }}>{c.numero_documento}</td>
                  <td style={{ padding:'0.7rem' }}><span style={{ background:'#e3f2fd', color:'#1565c0', padding:'0.2rem 0.5rem', borderRadius:'4px', fontSize:'0.8rem' }}>{c.tipo_cliente}</span></td>
                  <td style={{ padding:'0.7rem' }}>{c.telefono}</td>
                  <td style={{ padding:'0.7rem' }}>{c.ciudad}</td>
                  <td style={{ padding:'0.7rem' }}>
                    <button onClick={() => navegar(`/clientes/${c.id_cliente}`)} style={{ background:'#1976d2', color:'#fff', border:'none', padding:'0.3rem 0.7rem', borderRadius:'4px', marginRight:'0.4rem', fontSize:'0.8rem' }}>Editar</button>
                    <button onClick={() => eliminar(c.id_cliente)} style={{ background:'#c62828', color:'#fff', border:'none', padding:'0.3rem 0.7rem', borderRadius:'4px', fontSize:'0.8rem' }}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Clientes;