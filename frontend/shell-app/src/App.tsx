import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProveedor, useAuth } from './contextos/AutenticacionContexto';
import BarraNavegacion             from './componentes/BarraNavegacion';
import Inicio                      from './paginas/Inicio';

// Carga lazy de cada módulo
const Login          = lazy(() => import('./paginas/auth/Login'));
const Registro       = lazy(() => import('./paginas/auth/Registro'));
const Clientes       = lazy(() => import('./paginas/clientes/Clientes'));
const FormCliente    = lazy(() => import('./paginas/clientes/FormularioCliente'));
const Productos      = lazy(() => import('./paginas/productos/Productos'));
const FormProducto   = lazy(() => import('./paginas/productos/FormularioProducto'));
const Bodegas        = lazy(() => import('./paginas/bodegas/Bodegas'));
const FormBodega     = lazy(() => import('./paginas/bodegas/FormularioBodega'));
const Puertos        = lazy(() => import('./paginas/bodegas/Puertos'));
const FormPuerto     = lazy(() => import('./paginas/bodegas/Puertos'));
const SelectorEnvio  = lazy(() => import('./paginas/envios/SelectorEnvio'));
const EnvioTerrestre = lazy(() => import('./paginas/envios/EnvioTerrestre'));
const EnvioMaritimo  = lazy(() => import('./paginas/envios/EnvioMaritimo'));

const Cargando = () => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
    <p style={{ color: '#888', fontSize: '1.1rem' }}>⏳ Cargando...</p>
  </div>
);

const RutaProtegida: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { estaAutenticado } = useAuth();
  return estaAutenticado ? <>{children}</> : <Navigate to="/login" replace />;
};

const ContenidoApp: React.FC = () => {
  const { estaAutenticado } = useAuth();
  return (
    <BrowserRouter>
      {estaAutenticado && <BarraNavegacion />}
      <Suspense fallback={<Cargando />}>
        <Routes>
          {/* Públicas */}
          <Route path="/login"   element={<Login />} />
          <Route path="/registro" element={<Registro />} />

          {/* Protegidas */}
          <Route path="/" element={<RutaProtegida><Inicio /></RutaProtegida>} />

          {/* Clientes */}
          <Route path="/clientes"        element={<RutaProtegida><Clientes /></RutaProtegida>} />
          <Route path="/clientes/nuevo"  element={<RutaProtegida><FormCliente /></RutaProtegida>} />
          <Route path="/clientes/:id"    element={<RutaProtegida><FormCliente /></RutaProtegida>} />

          {/* Productos */}
          <Route path="/productos/terrestres"       element={<RutaProtegida><Productos tipo="terrestre" /></RutaProtegida>} />
          <Route path="/productos/terrestres/nuevo" element={<RutaProtegida><FormProducto tipo="terrestre" /></RutaProtegida>} />
          <Route path="/productos/maritimos"        element={<RutaProtegida><Productos tipo="maritimo" /></RutaProtegida>} />
          <Route path="/productos/maritimos/nuevo"  element={<RutaProtegida><FormProducto tipo="maritimo" /></RutaProtegida>} />

          {/* Bodegas */}
          <Route path="/bodegas"       element={<RutaProtegida><Bodegas /></RutaProtegida>} />
          <Route path="/bodegas/nuevo" element={<RutaProtegida><FormBodega /></RutaProtegida>} />
          <Route path="/bodegas/:id"   element={<RutaProtegida><FormBodega /></RutaProtegida>} />

          {/* Puertos */}
          <Route path="/puertos"       element={<RutaProtegida><Puertos /></RutaProtegida>} />
          <Route path="/puertos/nuevo" element={<RutaProtegida><FormPuerto /></RutaProtegida>} />
          <Route path="/puertos/:id"   element={<RutaProtegida><FormPuerto /></RutaProtegida>} />

          {/* Envíos */}
          <Route path="/envios"             element={<RutaProtegida><SelectorEnvio /></RutaProtegida>} />
          <Route path="/envios/terrestre"   element={<RutaProtegida><EnvioTerrestre /></RutaProtegida>} />
          <Route path="/envios/maritimo"    element={<RutaProtegida><EnvioMaritimo /></RutaProtegida>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};

const App: React.FC = () => (
  <AuthProveedor>
    <ContenidoApp />
  </AuthProveedor>
);

export default App;