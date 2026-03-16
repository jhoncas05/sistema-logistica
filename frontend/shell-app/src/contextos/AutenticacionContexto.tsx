import React, { createContext, useContext, useState, useCallback } from 'react';

interface InfoUsuario {
  id_usuario:     number;
  nombre_usuario: string;
  correo:         string;
  rol:            string;
}

interface AuthContextoTipo {
  usuario:         InfoUsuario | null;
  token:           string | null;
  estaAutenticado: boolean;
  iniciarSesion:   (token: string, usuario: InfoUsuario) => void;
  cerrarSesion:    () => void;
}

const AuthContexto = createContext<AuthContextoTipo | undefined>(undefined);

export const AuthProveedor: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(
    () => localStorage.getItem('lg_token')
  );
  const [usuario, setUsuario] = useState<InfoUsuario | null>(() => {
    const g = localStorage.getItem('lg_usuario');
    return g ? JSON.parse(g) : null;
  });

  const iniciarSesion = useCallback((nuevoToken: string, nuevoUsuario: InfoUsuario) => {
    localStorage.setItem('lg_token',   nuevoToken);
    localStorage.setItem('lg_usuario', JSON.stringify(nuevoUsuario));
    setToken(nuevoToken);
    setUsuario(nuevoUsuario);
  }, []);

  const cerrarSesion = useCallback(() => {
    localStorage.removeItem('lg_token');
    localStorage.removeItem('lg_usuario');
    setToken(null);
    setUsuario(null);
  }, []);

  return (
    <AuthContexto.Provider value={{
      usuario,
      token,
      estaAutenticado: !!token && !!usuario,
      iniciarSesion,
      cerrarSesion,
    }}>
      {children}
    </AuthContexto.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContexto);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProveedor');
  return ctx;
};