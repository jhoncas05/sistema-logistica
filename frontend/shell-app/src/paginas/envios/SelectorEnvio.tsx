import React from 'react';
import { useNavigate } from 'react-router-dom';

const SelectorEnvio: React.FC = () => {
  const navegar = useNavigate();

  return (
    <div style={{ padding:'2rem', maxWidth:'700px', margin:'0 auto' }}>
      <div style={{ marginBottom:'1.5rem' }}>
        <button onClick={() => navegar('/')} style={{ background:'none', border:'1px solid #ccc', padding:'0.3rem 0.8rem', borderRadius:'6px', marginRight:'1rem' }}>← Inicio</button>
        <span style={{ fontSize:'1.4rem', fontWeight:700, color:'#1a237e' }}>🚚 Gestionar Envíos</span>
      </div>

      <p style={{ color:'#666', marginBottom:'2rem' }}>Selecciona el tipo de envío que deseas registrar:</p>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1.5rem' }}>
        <div
          onClick={() => navegar('/envios/terrestre')}
          style={{ background:'#e8f5e9', border:'2px solid #4caf50', borderRadius:'12px', padding:'2rem', cursor:'pointer', textAlign:'center', transition:'transform 0.2s' }}
          onMouseEnter={e => (e.currentTarget as HTMLElement).style.transform='translateY(-4px)'}
          onMouseLeave={e => (e.currentTarget as HTMLElement).style.transform='translateY(0)'}
        >
          <div style={{ fontSize:'3rem', marginBottom:'0.8rem' }}>🚛</div>
          <h3 style={{ color:'#2e7d32', marginBottom:'0.5rem' }}>Envío Terrestre</h3>
          <p style={{ color:'#555', fontSize:'0.9rem' }}>Transporte en camión con ticket PDF para el conductor</p>
        </div>

        <div
          onClick={() => navegar('/envios/maritimo')}
          style={{ background:'#e3f2fd', border:'2px solid #2196f3', borderRadius:'12px', padding:'2rem', cursor:'pointer', textAlign:'center', transition:'transform 0.2s' }}
          onMouseEnter={e => (e.currentTarget as HTMLElement).style.transform='translateY(-4px)'}
          onMouseLeave={e => (e.currentTarget as HTMLElement).style.transform='translateY(0)'}
        >
          <div style={{ fontSize:'3rem', marginBottom:'0.8rem' }}>🚢</div>
          <h3 style={{ color:'#1565c0', marginBottom:'0.5rem' }}>Envío Marítimo</h3>
          <p style={{ color:'#555', fontSize:'0.9rem' }}>Transporte en flota marítima con ticket PDF para el marinero</p>
        </div>
      </div>
    </div>
  );
};

export default SelectorEnvio;