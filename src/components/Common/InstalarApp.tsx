import { useState, useSyncExternalStore } from 'react';
import { Download } from 'lucide-react';
import { estadoInstalacao, instalar, observarInstalacao } from '../../services/instalacao';

export default function InstalarApp() {
  const estado = useSyncExternalStore(observarInstalacao, estadoInstalacao);
  const [ajuda, setAjuda] = useState(false);
  if (estado === 'instalado') return null;
  return (
    <div>
      <button
        className="text-action"
        aria-expanded={ajuda}
        onClick={async () => {
          if (estado === 'disponivel') {
            try {
              await instalar();
            } catch {
              setAjuda(true);
            }
          } else setAjuda(!ajuda);
        }}
      >
        <Download size={17} /> Instalar aplicativo
      </button>
      {ajuda && (
        <p className="max-w-md text-sm text-muted-foreground" role="status">
          {window.isSecureContext
            ? 'No Android, abra este endereço no Chrome. No menu ⋮, toque em “Adicionar à tela inicial” e depois em “Instalar”.'
            : 'Para instalar no Android, abra o endereço HTTPS do aplicativo no Chrome.'}
        </p>
      )}
    </div>
  );
}
