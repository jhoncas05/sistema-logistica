import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API } from '../../api/config';

const Registro: React.FC = () => {
  const navegar = useNavigate();
  const [nombre,     setNombre]     = useState('');
  const [correo,     setCorreo]     = useState('');
  const [contrasena, setContrasena] = useState('');
  const [confirmar,  setConfirmar]  = useState('');
  const [error,      setError]      = useState('');
  const [exito,      setExito]      = useState('');
  const [cargando,   setCargando]   = useState(false);

  const manejarEnvio = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (contrasena !== confirmar) { setError('Las contraseñas no coinciden'); return; }
    setCargando(true);
    try {
      const res  = await fetch(`${API.AUTH}/auth/register`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre_usuario: nombre, correo, contrasena }),
      });
      const data = await res.json();
      if (!data.exito) throw new Error(data.mensaje);
      setExito('¡Cuenta creada! Redirigiendo...');
      setTimeout(() => navegar('/login'), 2000);
    } catch (err: any) {
      setError(err.message ?? 'Error al registrar');
    } finally {
      setCargando(false);
    }
  };

  const inp: React.CSSProperties = {
    width: '100%', padding: '0.75rem', borderRadius: '8px',
    border: '1.5px solid #ddd', fontSize: '1rem', outline: 'none',
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #1a237e 0%, #283593 100%)',
    }}>
      <div style={{
        background: '#fff', padding: '2.5rem', borderRadius: '16px',
        boxShadow: '0 8px 32px rgba(0,0,0,0.2)', width: '100%', maxWidth: '420px',
      }}>
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '3rem' }}>📋</div>
          <h1 style={{ fontSize: '1.5rem', color: '#1a237e' }}>Crear Cuenta</h1>
        </div>

        {error && <div style={{ background:'#fdecea', color:'#c62828', padding:'0.8rem', borderRadius:'8px', marginBottom:'1rem', fontSize:'0.9rem' }}>⚠️ {error}</div>}
        {exito && <div style={{ background:'#e8f5e9', color:'#2e7d32', padding:'0.8rem', borderRadius:'8px', marginBottom:'1rem', fontSize:'0.9rem' }}>✅ {exito}</div>}

        <form onSubmit={manejarEnvio}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display:'block', fontWeight:600, marginBottom:'0.3rem', fontSize:'0.9rem' }}>Nombre de usuario</label>
            <input type="text" value={nombre} onChange={e => setNombre(e.target.value)} placeholder="Tu nombre" required style={inp} />
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display:'block', fontWeight:600, marginBottom:'0.3rem', fontSize:'0.9rem' }}>Correo electrónico</label>
            <input type="email" value={correo} onChange={e => setCorreo(e.target.value)} placeholder="correo@ejemplo.com" required style={inp} />
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display:'block', fontWeight:600, marginBottom:'0.3rem', fontSize:'0.9rem' }}>Contraseña</label>
            <input type="password" value={contrasena} onChange={e => setContrasena(e.target.value)} placeholder="Mínimo 4 caracteres" required style={inp} />
          </div>
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display:'block', fontWeight:600, marginBottom:'0.3rem', fontSize:'0.9rem' }}>Confirmar contraseña</label>
            <input type="password" value={confirmar} onChange={e => setConfirmar(e.target.value)} placeholder="Repite tu contraseña" required style={inp} />
          </div>
          <button type="submit" disabled={cargando} style={{
            width:'100%', padding:'0.85rem', background: cargando ? '#9fa8da' : '#1a237e',
            color:'#fff', border:'none', borderRadius:'8px', fontSize:'1rem', fontWeight:600,
          }}>
            {cargando ? '⏳ Registrando...' : 'Crear Cuenta'}
          </button>
        </form>
        <p style={{ textAlign:'center', marginTop:'1.5rem', color:'#888', fontSize:'0.9rem' }}>
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" style={{ color:'#1a237e', fontWeight:600 }}>Inicia sesión</Link>
        </p>
      </div>
    </div>
  );
};

export default Registro;