import React, { useState, useEffect } from 'react';
import { useNavigate, useParams }      from 'react-router-dom';
import { API, headersAuth }            from '../../api/config';

const FormularioBodega: React.FC = () => {
  const navegar   = useNavigate();
  const { id }    = useParams();
  const esEdicion = !!id;

  const [form, setForm] = useState({
    direccion: '', ciudad: '', departamento: '', tarifa_base: '', dias_entrega: '',
  });
  const [error,    setError]    = useState('');
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    if (!esEdicion) return;
    fetch(`${API.BODEGAS}/bodegas/${id}`, { headers: headersAuth() })
      .then(r => r.json()).then(d => { if (d.exito) setForm(d.datos); });
  }, [id]);

  const cambiar = (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const manejarEnvio = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setCargando(true);
    try {
      const cuerpo = { ...form, tarifa_base: Number(form.tarifa_base), dias_entrega: Number(form.dias_entrega) };
      const url    = esEdicion ? `${API.BODEGAS}/bodegas/${id}` : `${API.BODEGAS}/bodegas`;
      const metodo = esEdicion ? 'PUT' : 'POST';
      const res    = await fetch(url, { method: metodo, headers: headersAuth(), body: JSON.stringify(cuerpo) });
      const data   = await res.json();
      if (!data.exito) throw new Error(data.mensaje);
      navegar('/bodegas');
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
        <button onClick={() => navegar('/bodegas')} style={{ background:'none', border:'1px solid #ccc', padding:'0.3rem 0.8rem', borderRadius:'6px', marginRight:'1rem' }}>← Volver</button>
        <span style={{ fontSize:'1.3rem', fontWeight:700, color:'#1a237e' }}>
          {esEdicion ? '✏️ Editar Bodega' : '🏭 Nueva Bodega'}
        </span>
      </div>

      {error && <div style={{ background:'#fdecea', color:'#c62828', padding:'0.8rem', borderRadius:'8px', marginBottom:'1rem' }}>⚠️ {error}</div>}

      <div style={{ background:'#fff', borderRadius:'12px', padding:'2rem', boxShadow:'0 2px 8px rgba(0,0,0,0.08)' }}>
        <form onSubmit={manejarEnvio}>
          <div style={{ display:'grid', gap:'1rem', marginBottom:'1.5rem' }}>
            <div>
              <label style={lbl}>Dirección *</label>
              <input name="direccion" value={form.direccion} onChange={cambiar} required style={inp} placeholder="Carrera 67a #32-45" />
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
              <div>
                <label style={lbl}>Ciudad *</label>
                <input name="ciudad" value={form.ciudad} onChange={cambiar} required style={inp} placeholder="Barranquilla" />
              </div>
              <div>
                <label style={lbl}>Departamento *</label>
                <input name="departamento" value={form.departamento} onChange={cambiar} required style={inp} placeholder="Atlántico" />
              </div>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
              <div>
                <label style={lbl}>Tarifa Base ($) *</label>
                <input name="tarifa_base" type="number" value={form.tarifa_base} onChange={cambiar} required style={inp} placeholder="80000" />
              </div>
              <div>
                <label style={lbl}>Días de Entrega *</label>
                <input name="dias_entrega" type="number" min="1" value={form.dias_entrega} onChange={cambiar} required style={inp} placeholder="1" />
              </div>
            </div>
          </div>

          <div style={{ display:'flex', gap:'1rem' }}>
            <button type="submit" disabled={cargando} style={{ background: cargando ? '#9fa8da':'#1a237e', color:'#fff', border:'none', padding:'0.75rem 2rem', borderRadius:'8px', fontWeight:600 }}>
              {cargando ? '⏳ Guardando...' : esEdicion ? '💾 Actualizar' : '✅ Crear Bodega'}
            </button>
            <button type="button" onClick={() => navegar('/bodegas')} style={{ background:'#6c757d', color:'#fff', border:'none', padding:'0.75rem 1.5rem', borderRadius:'8px' }}>
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FormularioBodega;