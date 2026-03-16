import React, { useState, useEffect } from 'react';
import { useNavigate }                 from 'react-router-dom';
import { API, headersAuth }            from '../../api/config';
import jsPDF                           from 'jspdf';

const EnvioTerrestre: React.FC = () => {
  const navegar = useNavigate();
  const [clientes,  setClientes]  = useState<any[]>([]);
  const [productos, setProductos] = useState<any[]>([]);
  const [bodegas,   setBodegas]   = useState<any[]>([]);
  const [resultado, setResultado] = useState<any>(null);
  const [error,     setError]     = useState('');
  const [cargando,  setCargando]  = useState(false);

  const [form, setForm] = useState({
    id_cliente: '', id_producto: '', cantidad_producto: 1,
    id_bodega: '', placa_vehiculo: '',
  });

  useEffect(() => {
    Promise.all([
      fetch(`${API.CLIENTES}/clientes`,            { headers: headersAuth() }).then(r => r.json()),
      fetch(`${API.PRODUCTOS}/productos/terrestres`, { headers: headersAuth() }).then(r => r.json()),
      fetch(`${API.BODEGAS}/bodegas`,              { headers: headersAuth() }).then(r => r.json()),
    ]).then(([c, p, b]) => {
      if (c.exito) setClientes(c.datos);
      if (p.exito) setProductos(p.datos);
      if (b.exito) setBodegas(b.datos);
    });
  }, []);

  const bodegaSeleccionada = bodegas.find(b => b.id_bodega === form.id_bodega);

  const cambiar = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const manejarEnvio = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setCargando(true);
    try {
      const res  = await fetch(`${API.ENVIOS}/envios/terrestres`, {
        method: 'POST', headers: headersAuth(),
        body: JSON.stringify({ ...form, cantidad_producto: Number(form.cantidad_producto) }),
      });
      const data = await res.json();
      if (!data.exito) throw new Error(data.mensaje);
      setResultado(data.datos);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  const descargarPDF = () => {
    const doc = new jsPDF();
    const s   = resultado;

    doc.setFillColor(26, 35, 126);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('TICKET DE ENVIO TERRESTRE', 105, 18, { align: 'center' });
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.text('Logistica Barranquilla S.A.S', 105, 30, { align: 'center' });

    doc.setFillColor(232, 245, 233);
    doc.rect(20, 48, 170, 18, 'F');
    doc.setTextColor(46, 125, 50);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text(`Numero de Guia: ${s.numero_guia}`, 105, 61, { align: 'center' });

    doc.setTextColor(33, 37, 41);
    doc.setFontSize(11);
    const filas: [string, string][] = [
      ['Cliente:',          s.id_cliente],
      ['Producto:',         s.id_producto],
      ['Cantidad:',         String(s.cantidad_producto)],
      ['Bodega Entrega:',   s.id_bodega],
      ['Placa Vehiculo:',   s.placa_vehiculo],
      ['Fecha Registro:',   new Date(s.fecha_registro).toLocaleDateString('es-CO')],
      ['Fecha Entrega:',    new Date(s.fecha_entrega).toLocaleDateString('es-CO')],
    ];

    let y = 82;
    filas.forEach(([lbl, val]) => {
      doc.setFont('helvetica', 'bold');   doc.text(lbl, 25, y);
      doc.setFont('helvetica', 'normal'); doc.text(val, 90, y);
      doc.setDrawColor(220, 220, 220);    doc.line(25, y+2, 185, y+2);
      y += 12;
    });

    y += 5;
    doc.setFillColor(248, 249, 250);
    doc.rect(20, y, 170, 44, 'F');
    doc.setFont('helvetica', 'normal');
    doc.text('Precio Envio:',  30, y+12);
    doc.text(`$${Number(s.precio_envio).toLocaleString('es-CO')}`, 185, y+12, { align:'right' });
    doc.setTextColor(198, 40, 40);
    doc.text('Descuento:',     30, y+24);
    doc.text(`-$${Number(s.descuento).toLocaleString('es-CO')}`, 185, y+24, { align:'right' });
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(26, 35, 126);
    doc.text('TOTAL A PAGAR:', 30, y+38);
    doc.text(`$${Number(s.precio_final).toLocaleString('es-CO')}`, 185, y+38, { align:'right' });

    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.setFont('helvetica', 'normal');
    doc.text('Documento generado automaticamente por el sistema de gestion logistica', 105, 275, { align:'center' });
    doc.text(`Generado: ${new Date().toLocaleString('es-CO')}`, 105, 281, { align:'center' });

    doc.save(`Ticket_Terrestre_${s.numero_guia}.pdf`);
  };

  const sel: React.CSSProperties = { width:'100%', padding:'0.65rem', borderRadius:'6px', border:'1px solid #ccc', fontSize:'0.95rem' };
  const lbl: React.CSSProperties = { display:'block', fontWeight:600, marginBottom:'0.3rem', fontSize:'0.88rem', color:'#444' };

  if (resultado) return (
    <div style={{ padding:'2rem', maxWidth:'600px', margin:'0 auto' }}>
      <div style={{ background:'#e8f5e9', border:'1px solid #c3e6cb', borderRadius:'12px', padding:'2rem', textAlign:'center' }}>
        <div style={{ fontSize:'3rem', marginBottom:'1rem' }}>✅</div>
        <h2 style={{ color:'#2e7d32', marginBottom:'0.5rem' }}>Envío Registrado Exitosamente</h2>
        <p style={{ fontSize:'1.1rem', fontWeight:700 }}>Guía: {resultado.numero_guia}</p>
        <p>Entrega estimada: {new Date(resultado.fecha_entrega).toLocaleDateString('es-CO')}</p>
        <p style={{ fontSize:'1.2rem', fontWeight:700, color:'#1a237e', margin:'0.5rem 0' }}>
          Total: ${Number(resultado.precio_final).toLocaleString('es-CO')}
        </p>
        {resultado.descuento > 0 && (
          <p style={{ color:'#2e7d32', fontSize:'0.9rem' }}>
            🎉 Descuento del 5% aplicado: -${Number(resultado.descuento).toLocaleString('es-CO')}
          </p>
        )}
        <div style={{ display:'flex', gap:'1rem', justifyContent:'center', marginTop:'1.5rem', flexWrap:'wrap' }}>
          <button onClick={descargarPDF} style={{ background:'#2e7d32', color:'#fff', border:'none', padding:'0.7rem 1.5rem', borderRadius:'8px', fontWeight:600 }}>
            📄 Descargar Ticket PDF
          </button>
          <button onClick={() => setResultado(null)} style={{ background:'#1a237e', color:'#fff', border:'none', padding:'0.7rem 1.5rem', borderRadius:'8px' }}>
            + Nuevo Envío
          </button>
          <button onClick={() => navegar('/envios')} style={{ background:'#6c757d', color:'#fff', border:'none', padding:'0.7rem 1.5rem', borderRadius:'8px' }}>
            ← Volver
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ padding:'2rem', maxWidth:'700px', margin:'0 auto' }}>
      <div style={{ marginBottom:'1.5rem' }}>
        <button onClick={() => navegar('/envios')} style={{ background:'none', border:'1px solid #ccc', padding:'0.3rem 0.8rem', borderRadius:'6px', marginRight:'1rem' }}>← Volver</button>
        <span style={{ fontSize:'1.3rem', fontWeight:700, color:'#1a237e' }}>🚛 Registrar Envío Terrestre</span>
      </div>

      {error && <div style={{ background:'#fdecea', color:'#c62828', padding:'0.8rem', borderRadius:'8px', marginBottom:'1rem' }}>⚠️ {error}</div>}

      <div style={{ background:'#fff', borderRadius:'12px', padding:'2rem', boxShadow:'0 2px 8px rgba(0,0,0,0.08)' }}>
        <form onSubmit={manejarEnvio}>
          <div style={{ display:'grid', gap:'1rem', marginBottom:'1.5rem' }}>
            <div>
              <label style={lbl}>Cliente *</label>
              <select name="id_cliente" value={form.id_cliente} onChange={cambiar} required style={sel}>
                <option value="">-- Seleccione un cliente --</option>
                {clientes.map(c => <option key={c.id_cliente} value={c.id_cliente}>{c.id_cliente} — {c.razon_social}</option>)}
              </select>
            </div>

            <div>
              <label style={lbl}>Producto Terrestre *</label>
              <select name="id_producto" value={form.id_producto} onChange={cambiar} required style={sel}>
                <option value="">-- Seleccione un producto --</option>
                {productos.map(p => <option key={p.id_producto} value={p.id_producto}>{p.id_producto} — {p.nombre_producto}</option>)}
              </select>
            </div>

            <div>
              <label style={lbl}>Cantidad de Producto *</label>
              <input name="cantidad_producto" type="number" min="1" value={form.cantidad_producto}
                onChange={cambiar} required style={sel} />
              {Number(form.cantidad_producto) > 10 && (
                <p style={{ color:'#2e7d32', fontSize:'0.85rem', marginTop:'0.3rem' }}>🎉 Aplica descuento del 5% por volumen</p>
              )}
            </div>

            <div>
              <label style={lbl}>Fecha de Registro</label>
              <input value={new Date().toLocaleDateString('es-CO')} disabled style={{ ...sel, background:'#f5f5f5' }} />
              <small style={{ color:'#888' }}>Generada automáticamente</small>
            </div>

            <div>
              <label style={lbl}>Bodega de Entrega *</label>
              <select name="id_bodega" value={form.id_bodega} onChange={cambiar} required style={sel}>
                <option value="">-- Seleccione una bodega --</option>
                {bodegas.map(b => (
                  <option key={b.id_bodega} value={b.id_bodega}>
                    {b.id_bodega} — {b.ciudad} (${Number(b.tarifa_base).toLocaleString('es-CO')} · {b.dias_entrega} día(s))
                  </option>
                ))}
              </select>
              {bodegaSeleccionada && (
                <p style={{ color:'#1565c0', fontSize:'0.85rem', marginTop:'0.3rem' }}>
                  📅 Entrega estimada: {new Date(Date.now() + bodegaSeleccionada.dias_entrega * 86400000).toLocaleDateString('es-CO')}
                </p>
              )}
            </div>

            <div>
              <label style={lbl}>Placa del Vehículo * (formato: AAA123)</label>
              <input name="placa_vehiculo" value={form.placa_vehiculo}
                onChange={e => setForm(prev => ({ ...prev, placa_vehiculo: e.target.value.toUpperCase() }))}
                required style={sel} placeholder="AAA123" maxLength={6} />
            </div>
          </div>

          <div style={{ display:'flex', gap:'1rem' }}>
            <button type="submit" disabled={cargando} style={{ background: cargando ? '#9fa8da':'#1a237e', color:'#fff', border:'none', padding:'0.75rem 2rem', borderRadius:'8px', fontWeight:600 }}>
              {cargando ? '⏳ Registrando...' : '📋 Registrar Envío'}
            </button>
            <button type="button" onClick={() => navegar('/envios')} style={{ background:'#6c757d', color:'#fff', border:'none', padding:'0.75rem 1.5rem', borderRadius:'8px' }}>
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EnvioTerrestre;