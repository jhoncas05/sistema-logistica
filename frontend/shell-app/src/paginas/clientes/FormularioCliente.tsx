import React, { useState, useEffect } from 'react';
import { useNavigate, useParams }      from 'react-router-dom';
import { API, headersAuth }            from '../../api/config';

const FormularioCliente: React.FC = () => {
  const navegar     = useNavigate();
  const { id }      = useParams();
  const esEdicion   = !!id;

  const [form, setForm] = useState({
    razon_social: '', tipo_documento: 'NIT', numero_documento: '',
    tipo_cliente: 'terrestre', telefono: '', correo: '',
    direccion: '', ciudad: '', departamento: '',
  });
  const [error,    setError]    = useState('');
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    if (!esEdicion) return;
    fetch(`${API.CLIENTES}/clientes/${id}`, { headers: headersAuth() })
      .then(r => r.json()).then(d => { if (d.exito) setForm(d.datos); });
  }, [id]);

  const cambiar = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const manejarEnvio = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setCargando(true);
    try {
      const url    = esEdicion ? `${API.CLIENTES}/clientes/${id}` : `${API.CLIENTES}/clientes`;
      const metodo = esEdicion ? 'PUT' : 'POST';
      const res    = await fetch(url, { method: metodo, headers: headersAuth(), body: JSON.stringify(form) });
      const data   = await res.json();
      if (!data.exito) throw new Error(data.mensaje);
      navegar('/clientes');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  const inp: React.CSSProperties = { width:'100%', padding:'0.65rem', borderRadius:'6px', border:'1px solid #ccc', fontSize:'0.95rem' };
  const lbl: React.CSSProperties = { display:'block', fontWeight:600, marginBottom:'0.3rem', fontSize:'0.88rem', color:'#444' };

  return (
    <div style={{ padding:'2rem', maxWidth:'700px', margin:'0 auto' }}>
      <div style={{ marginBottom:'1.5rem' }}>
        <button onClick={() => navegar('/clientes')} style={{ background:'none', border:'1px solid #ccc', padding:'0.3rem 0.8rem', borderRadius:'6px', marginRight:'1rem' }}>← Volver</button>
        <span style={{ fontSize:'1.3rem', fontWeight:700, color:'#1a237e' }}>
          {esEdicion ? '✏️ Editar Cliente' : '➕ Nuevo Cliente'}
        </span>
      </div>

      {error && <div style={{ background:'#fdecea', color:'#c62828', padding:'0.8rem', borderRadius:'8px', marginBottom:'1rem' }}>⚠️ {error}</div>}

      <div style={{ background:'#fff', borderRadius:'12px', padding:'2rem', boxShadow:'0 2px 8px rgba(0,0,0,0.08)' }}>
        <form onSubmit={manejarEnvio}>
          <h3 style={{ color:'#1a237e', marginBottom:'1rem', borderBottom:'2px solid #e0e0e0', paddingBottom:'0.5rem' }}>Datos Básicos</h3>

          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem', marginBottom:'1rem' }}>
            <div>
              <label style={lbl}>Razón Social *</label>
              <input name="razon_social" value={form.razon_social} onChange={cambiar} required style={inp} placeholder="Empresa S.A.S" />
            </div>
            <div>
              <label style={lbl}>Tipo de Cliente *</label>
              <select name="tipo_cliente" value={form.tipo_cliente} onChange={cambiar} style={inp}>
                <option value="terrestre">Terrestre</option>
                <option value="maritimo">Marítimo</option>
                <option value="ambos">Ambos</option>
              </select>
            </div>
            <div>
              <label style={lbl}>Tipo de Documento *</label>
              <select name="tipo_documento" value={form.tipo_documento} onChange={cambiar} style={inp}>
                <option value="NIT">NIT</option>
                <option value="Cedula">Cédula</option>
                <option value="Pasaporte">Pasaporte</option>
                <option value="RUT">RUT</option>
              </select>
            </div>
            <div>
              <label style={lbl}>Número de Documento *</label>
              <input name="numero_documento" value={form.numero_documento} onChange={cambiar} required style={inp} placeholder="900123456" />
            </div>
          </div>

          <h3 style={{ color:'#1a237e', marginBottom:'1rem', borderBottom:'2px solid #e0e0e0', paddingBottom:'0.5rem' }}>Datos de Contacto</h3>

          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem', marginBottom:'1rem' }}>
            <div>
              <label style={lbl}>Teléfono *</label>
              <input name="telefono" value={form.telefono} onChange={cambiar} required style={inp} placeholder="3001234567" />
            </div>
            <div>
              <label style={lbl}>Correo Electrónico *</label>
              <input name="correo" type="email" value={form.correo} onChange={cambiar} required style={inp} placeholder="contacto@empresa.com" />
            </div>
            <div style={{ gridColumn:'1/-1' }}>
              <label style={lbl}>Dirección *</label>
              <input name="direccion" value={form.direccion} onChange={cambiar} required style={inp} placeholder="Carrera 69a #28-15" />
            </div>
            <div>
              <label style={lbl}>Ciudad *</label>
              <input name="ciudad" value={form.ciudad} onChange={cambiar} required style={inp} placeholder="Barranquilla" />
            </div>
            <div>
              <label style={lbl}>Departamento *</label>
              <input name="departamento" value={form.departamento} onChange={cambiar} required style={inp} placeholder="Atlántico" />
            </div>
          </div>

          <div style={{ display:'flex', gap:'1rem', marginTop:'1.5rem' }}>
            <button type="submit" disabled={cargando} style={{ background: cargando ? '#9fa8da' : '#1a237e', color:'#fff', border:'none', padding:'0.75rem 2rem', borderRadius:'8px', fontWeight:600, fontSize:'1rem' }}>
              {cargando ? '⏳ Guardando...' : esEdicion ? '💾 Actualizar' : '✅ Crear Cliente'}
            </button>
            <button type="button" onClick={() => navegar('/clientes')} style={{ background:'#6c757d', color:'#fff', border:'none', padding:'0.75rem 1.5rem', borderRadius:'8px' }}>
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FormularioCliente;