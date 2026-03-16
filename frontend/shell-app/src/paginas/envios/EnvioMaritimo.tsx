import React, { useState, useEffect } from 'react';
import { useNavigate }                 from 'react-router-dom';
import { API, headersAuth }            from '../../api/config';
import jsPDF                           from 'jspdf';

const EnvioMaritimo: React.FC = () => {
  const navegar = useNavigate();
  const [clientes,  setClientes]  = useState<any[]>([]);
  const [productos, setProductos] = useState<any[]>([]);
  const [puertos,   setPuertos]   = useState<any[]>([]);
  const [resultado, setResultado] = useState<any>(null);
  const [error,     setError]     = useState('');
  const [cargando,  setCargando]  = useState(false);

  const [form, setForm] = useState({
    id_cliente: '', id_producto: '', cantidad_producto: 1,
    id_puerto: '', numero_flota: '',
  });

  useEffect(() => {
    Promise.all([
      fetch(`${API.CLIENTES}/clientes`,           { headers: headersAuth() }).then(r => r.json()),
      fetch(`${API.PRODUCTOS}/productos/maritimos`, { headers: headersAuth() }).then(r => r.json()),
      fetch(`${API.BODEGAS}/puertos`,             { headers: headersAuth() }).then(r => r.json()),
    ]).then(([c, p, pu]) => {
      if (c.exito)  setClientes(c.datos);
      if (p.exito)  setProductos(p.datos);
      if (pu.exito) setPuertos(pu.datos);
    });
  }, []);

  const puertoSeleccionado = puertos.find(p => p.id_puerto === form.id_puerto);

  const cambiar = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const manejarEnvio = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setCargando(true);
    try {
      const res  = await fetch(`${API.ENVIOS}/envios/maritimos`, {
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

    doc.setFillColor(13, 71, 161);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('TICKET DE ENVIO MARITIMO', 105, 18, { align: 'center' });
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.text('Logistica Barranquilla S.A.S', 105, 30, { align: 'center' });

    doc.setFillColor(227, 242, 253);
    doc.rect(20, 48, 170, 18, 'F');
    doc.setTextColor(21, 101, 192);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text(`Numero de Guia: ${s.numero_guia}`, 105, 61, { align: 'center' });

    doc.setTextColor(33, 37, 41);
    doc.setFontSize(11);
    const filas: [string, string][] = [
      ['Cliente:',         s.id_cliente],
      ['Producto:',        s.id_producto],
      ['Cantidad:',        String(s.cantidad_producto)],
      ['Puerto Entrega:',  s.id_puerto],
      ['Numero Flota:',    s.numero_flota],
      ['Fecha Registro:',  new Date(s.fecha_registro).toLocaleDateString('es-CO')],
      ['Fecha Entrega:',   new Date(s.fecha_entrega).toLocaleDateString('es-CO')],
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
    doc.text('Precio Envio:', 30, y+12);
    doc.text(`$${Number(s.precio_envio).toLocaleString('es-CO')}`, 185, y+12, { align:'right' });
    doc.setTextColor(198, 40, 40);
    doc.text('Descuento:',    30, y+24);
    doc.text(`-$${Number(s.descuento).toLocaleString('es-CO')}`, 185, y+24, { align:'right' });
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(13, 71, 161);
    doc.text('TOTAL A PAGAR:', 30, y+38);
    doc.text(`$${Number(s.precio_final).toLocaleString('es-CO')}`, 185, y+38, { align:'right' });

    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.setFont('helvetica', 'normal');
    doc.text('Documento generado automaticamente por el sistema de gestion logistica', 105, 275, { align:'center' });
    doc.text(`Generado: ${new Date().toLocaleString('es-CO')}`, 105, 281, { align:'center' });

    doc.save(`Ticket_Maritimo_${s.numero_guia}.pdf`);
  };

  const sel: React.CSSProperties = { width:'100%', padding:'0.65rem', borderRadius:'6px', border:'1px solid #ccc', fontSize:'0.95rem' };
  const lbl: React.CSSProperties = { display:'block', fontWeight:600, marginBottom:'0.3rem', fontSize:'0.88rem', color:'#444' };

  if (resultado) return (
    <div style={{ padding:'2rem', maxWidth:'600px', margin:'0 auto' }}>
      <div style={{ background:'#e3f2fd', border:'1px solid #90caf9', borderRadius:'12px', padding:'2rem', textAlign:'center' }}>
        <div style={{ fontSize:'3rem', marginBottom:'1rem' }}>✅</div>
        <h2 style={{ color:'#1565c0', marginBottom:'0.5rem' }}>Envío Marítimo Registrado</h2>
        <p style={{ fontSize:'1.1rem', fontWeight:700 }}>Guía: {resultado.numero_guia}</p>
        <p>Entrega estimada: {new Date(resultado.fecha_entrega).toLocaleDateString('es-CO')}</p>
        <p style={{ fontSize:'1.2rem', fontWeight:700, color:'#1a237e', margin:'0.5rem 0' }}>
          Total: ${Number(resultado.precio_final).toLocaleString('es-CO')}
        </p>
        {resultado.descuento > 0 && (
          <p style={{ color:'#1565c0', fontSize:'0.9rem' }}>
            🎉 Descuento del 3% aplicado: -${Number(resultado.descuento).toLocaleString('es-CO')}
          </p>
        )}
        <div style={{ display:'flex', gap:'1rem', justifyContent:'center', marginTop:'1.5rem', flexWrap:'wrap' }}>
          <button onClick={descargarPDF} style={{ background:'#1565c0', color:'#fff', border:'none', padding:'0.7rem 1.5rem', borderRadius:'8px', fontWeight:600 }}>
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
        <span style={{ fontSize:'1.3rem', fontWeight:700, color:'#1a237e' }}>🚢 Registrar Envío Marítimo</span>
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
              <label style={lbl}>Producto Marítimo *</label>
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
                <p style={{ color:'#1565c0', fontSize:'0.85rem', marginTop:'0.3rem' }}>🎉 Aplica descuento del 3% por volumen</p>
              )}
            </div>

            <div>
              <label style={lbl}>Fecha de Registro</label>
              <input value={new Date().toLocaleDateString('es-CO')} disabled style={{ ...sel, background:'#f5f5f5' }} />
              <small style={{ color:'#888' }}>Generada automáticamente</small>
            </div>

            <div>
              <label style={lbl}>Puerto de Entrega *</label>
              <select name="id_puerto" value={form.id_puerto} onChange={cambiar} required style={sel}>
                <option value="">-- Seleccione un puerto --</option>
                {puertos.map(p => (
                  <option key={p.id_puerto} value={p.id_puerto}>
                    {p.id_puerto} — {p.ciudad} (${Number(p.tarifa_base).toLocaleString('es-CO')} · {p.dias_entrega} día(s))
                  </option>
                ))}
              </select>
              {puertoSeleccionado && (
                <p style={{ color:'#1565c0', fontSize:'0.85rem', marginTop:'0.3rem' }}>
                  📅 Entrega estimada: {new Date(Date.now() + puertoSeleccionado.dias_entrega * 86400000).toLocaleDateString('es-CO')}
                </p>
              )}
            </div>

            <div>
              <label style={lbl}>Número de Flota * (formato: AAA1234A)</label>
              <input name="numero_flota" value={form.numero_flota}
                onChange={e => setForm(prev => ({ ...prev, numero_flota: e.target.value.toUpperCase() }))}
                required style={sel} placeholder="AAA1234A" maxLength={8} />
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

export default EnvioMaritimo;