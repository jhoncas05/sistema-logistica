import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth }           from '../../contextos/AutenticacionContexto';
import { API }               from '../../api/config';

const Login: React.FC = () => {
  const { iniciarSesion }           = useAuth();
  const navegar                     = useNavigate();
  const [correo,     setCorreo]     = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error,      setError]      = useState('');
  const [cargando,   setCargando]   = useState(false);

  const manejarEnvio = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setCargando(true);
    try {
      const res  = await fetch(`${API.AUTH}/auth/login`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ correo, contrasena }),
      });
      const data = await res.json();
      if (!data.exito) throw new Error(data.mensaje);

      // Guardar sesión y redirigir
      iniciarSesion(data.datos.token, data.datos.usuario);
      navegar('/', { replace: true }); // ← redirigir inmediatamente
    } catch (err: any) {
      setError(err.message ?? 'Error al iniciar sesión');
    } finally {
      setCargando(false);
    }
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
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ fontSize: '3.5rem' }}>🚢</div>
          <h1 style={{ fontSize: '1.6rem', color: '#1a237e' }}>LogísticaBarranquilla</h1>
          <p style={{ color: '#888', fontSize: '0.9rem' }}>Inicia sesión para continuar</p>
        </div>

        {error && (
          <div style={{ background:'#fdecea', color:'#c62828', padding:'0.8rem', borderRadius:'8px', marginBottom:'1rem', fontSize:'0.9rem' }}>
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={manejarEnvio}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display:'block', fontWeight:600, marginBottom:'0.3rem', fontSize:'0.9rem' }}>Correo electrónico</label>
            <input type="email" value={correo} onChange={e => setCorreo(e.target.value)}
              placeholder="admin@logistica.com" required
              style={{ width:'100%', padding:'0.75rem', borderRadius:'8px', border:'1.5px solid #ddd', fontSize:'1rem' }} />
          </div>
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display:'block', fontWeight:600, marginBottom:'0.3rem', fontSize:'0.9rem' }}>Contraseña</label>
            <input type="password" value={contrasena} onChange={e => setContrasena(e.target.value)}
              placeholder="Tu contraseña" required
              style={{ width:'100%', padding:'0.75rem', borderRadius:'8px', border:'1.5px solid #ddd', fontSize:'1rem' }} />
          </div>
          <button type="submit" disabled={cargando} style={{
            width:'100%', padding:'0.85rem', background: cargando ? '#9fa8da':'#1a237e',
            color:'#fff', border:'none', borderRadius:'8px', fontSize:'1rem', fontWeight:600,
          }}>
            {cargando ? '⏳ Ingresando...' : 'Iniciar Sesión'}
          </button>
        </form>

        <p style={{ textAlign:'center', marginTop:'1.5rem', color:'#888', fontSize:'0.9rem' }}>
          ¿No tienes cuenta?{' '}
          <Link to="/registro" style={{ color:'#1a237e', fontWeight:600 }}>Regístrate</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;