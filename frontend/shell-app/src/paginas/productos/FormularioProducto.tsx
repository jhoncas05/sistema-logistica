import React, { useState } from 'react';
import { useNavigate }      from 'react-router-dom';
import { API, headersAuth } from '../../api/config';

interface Props { tipo: 'terrestre' | 'maritimo'; }

const FormularioProducto: React.FC<Props> = ({ tipo }) => {
  const navegar     = useNavigate();
  const esTerrestre = tipo === 'terrestre';
  const endpoint    = esTerrestre ? 'terrestres' : 'maritimos';

  const [form, setForm] = useState({
    nombre_producto: '', descripcion: '', categoria: '', tipo_producto: '',
  });
  const [error,    setError]    = useState('');
  const [cargando, setCargando] = useState(false);

  const cambiar = (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const manejarEnvio = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setCargando(true);
    try {
      const res  = await fetch(`${API.PRODUCTOS}/productos/${endpoint}`, {
        method: 'POST', headers: headersAuth(), body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!data.exito) throw new Error(data.mensaje);
      navegar(`/productos/${endpoint}`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  const inp: React.CSSProperties = { width:'100%', padding:'0.65rem', borderRadius:'6px', border:'1px solid #ccc', fontSize:'0.95rem' };
  const lbl: React.CSSProperties = { display:'block', fontWeight:600, marginBottom:'0.3rem', fontSize:'0.88rem', color:'#444' };

  return (
    <div style={{ padding:'2rem', maxWidth:'600px', margin:'0 auto' }}>
      <div style={{ marginBottom:'1.5rem' }}>
        <button onClick={() => navegar(`/productos/${endpoint}`)} style={{ background:'none', border:'1px solid #ccc', padding:'0.3rem 0.8rem', borderRadius:'6px', marginRight:'1rem' }}>← Volver</button>
        <span style={{ fontSize:'1.3rem', fontWeight:700, color:'#1a237e' }}>
          {esTerrestre ? '📦 Nuevo Producto Terrestre' : '🚢 Nuevo Producto Marítimo'}
        </span>
      </div>

      {error && <div style={{ background:'#fdecea', color:'#c62828', padding:'0.8rem', borderRadius:'8px', marginBottom:'1rem' }}>⚠️ {error}</div>}

      <div style={{ background:'#fff', borderRadius:'12px', padding:'2rem', boxShadow:'0 2px 8px rgba(0,0,0,0.08)' }}>
        <form onSubmit={manejarEnvio}>
          <div style={{ display:'grid', gap:'1rem', marginBottom:'1.5rem' }}>
            <div>
              <label style={lbl}>Nombre del Producto *</label>
              <input name="nombre_producto" value={form.nombre_producto} onChange={cambiar} required style={inp} placeholder={esTerrestre ? 'Televisores' : 'Ropa'} />
            </div>
            <div>
              <label style={lbl}>Descripción *</label>
              <input name="descripcion" value={form.descripcion} onChange={cambiar} required style={inp} placeholder="Descripción del producto" />
            </div>
            <div>
              <label style={lbl}>Categoría *</label>
              <input name="categoria" value={form.categoria} onChange={cambiar} required style={inp} placeholder={esTerrestre ? 'Electrónica' : 'Textiles'} />
            </div>
            <div>
              <label style={lbl}>Tipo de Producto *</label>
              <input name="tipo_producto" value={form.tipo_producto} onChange={cambiar} required style={inp} placeholder={esTerrestre ? 'Electrodoméstico' : 'Vestuario'} />
            </div>
          </div>

          <div style={{ display:'flex', gap:'1rem' }}>
            <button type="submit" disabled={cargando} style={{ background: cargando ? '#9fa8da':'#1a237e', color:'#fff', border:'none', padding:'0.75rem 2rem', borderRadius:'8px', fontWeight:600 }}>
              {cargando ? '⏳ Guardando...' : '✅ Crear Producto'}
            </button>
            <button type="button" onClick={() => navegar(`/productos/${endpoint}`)} style={{ background:'#6c757d', color:'#fff', border:'none', padding:'0.75rem 1.5rem', borderRadius:'8px' }}>
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FormularioProducto;