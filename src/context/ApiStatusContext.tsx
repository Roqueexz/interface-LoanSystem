import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { SERVER_CFG } from '../appConfig';

interface ApiStatusContextData {
  apiOffline: boolean;
  marcarOffline: () => void;
  marcarOnline: () => void;
  verificarConexao: () => Promise<boolean>;
}

const ApiStatusContext = createContext<ApiStatusContextData>({} as ApiStatusContextData);

export const ApiStatusProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [apiOffline, setApiOffline] = useState(false);

  const marcarOffline = useCallback(() => {
    setApiOffline(true);
  }, []);

  const marcarOnline = useCallback(() => {
    setApiOffline(false);
  }, []);

  const verificarConexao = useCallback(async (): Promise<boolean> => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    try {
      const resposta = await fetch(SERVER_CFG.SERVER_URL + '/api/health', {signal:controller.signal,cache:'no-store'});
      if (resposta.ok) { marcarOnline(); return true; }
    } catch {
      // Mantém a indicação offline até receber uma resposta válida.
    } finally { clearTimeout(timeout); }
    marcarOffline(); return false;
  }, [marcarOnline, marcarOffline]);

  useEffect(() => {
    const handleOffline = () => setApiOffline(true);
    const handleOnline = () => setApiOffline(false);

    window.addEventListener('api:offline', handleOffline);
    window.addEventListener('api:online', handleOnline);

    return () => {
      window.removeEventListener('api:offline', handleOffline);
      window.removeEventListener('api:online', handleOnline);
    };
  }, []);

  return (
    <ApiStatusContext.Provider value={{ apiOffline, marcarOffline, marcarOnline, verificarConexao }}>
      {children}
    </ApiStatusContext.Provider>
  );
};

export const useApiStatus = (): ApiStatusContextData => {
  const context = useContext(ApiStatusContext);
  if (!context) {
    throw new Error('useApiStatus deve ser utilizado dentro de um ApiStatusProvider');
  }
  return context;
};
