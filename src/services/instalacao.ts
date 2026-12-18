interface InstallEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let convite: InstallEvent | null = null;
let instalado = window.matchMedia('(display-mode: standalone)').matches;
const listeners = new Set<() => void>();
function atualizar() {
  for (const listener of listeners) listener();
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  convite = e as InstallEvent;
  atualizar();
});
window.addEventListener('appinstalled', () => {
  instalado = true;
  convite = null;
  atualizar();
});

export function observarInstalacao(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
export function estadoInstalacao() {
  return instalado ? 'instalado' : convite ? 'disponivel' : 'manual';
}
export async function instalar() {
  const atual = convite;
  if (!atual) return;
  convite = null;
  atualizar();
  await atual.prompt();
  await atual.userChoice;
}
