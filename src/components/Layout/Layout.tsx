import { useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Vault,
  LayoutDashboard,
  Users,
  CalendarDays,
  HandCoins,
  Bell,
  CircleUserRound,
  Sun,
  Moon,
  WifiOff,
} from 'lucide-react';
import { useApiStatus } from '../../context/ApiStatusContext';
import { useTheme } from '../../context/ThemeContext';

const principal = [
  { to: '/inicio', label: 'Início', Icon: LayoutDashboard },
  { to: '/caixa', label: 'Cofre', Icon: Vault },
  { to: '/clientes', label: 'Clientes', Icon: Users },
  { to: '/emprestimos', label: 'Empréstimos', Icon: HandCoins },
  { to: '/calendario', label: 'Agenda', Icon: CalendarDays },
];
const conta = [
  { to: '/notificacoes', label: 'Notificações', Icon: Bell },
  { to: '/perfil', label: 'Perfil', Icon: CircleUserRound },
];

export default function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { apiOffline, verificarConexao } = useApiStatus();
  const [verificando, setVerificando] = useState(false);
  function link({ to, label, Icon }: (typeof principal)[number]) {
    const ativo =
      pathname === to ||
      pathname.startsWith(to + '/') ||
      (to === '/clientes' && pathname.startsWith('/editar-cliente/')) ||
      (to === '/emprestimos' && pathname.startsWith('/editar-emprestimo/'));
    return (
      <Link key={to} to={to} aria-label={label} aria-current={ativo ? 'page' : undefined}>
        <Icon size={20} aria-hidden="true" />
        <span>{label}</span>
      </Link>
    );
  }
  const marca = (
    <Link to="/inicio" className="brand">
      <span>
        <Vault size={23} />
      </span>
      LoanSystem
    </Link>
  );
  const tema = (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === 'light' ? 'Ativar tema escuro' : 'Ativar tema claro'}
    >
      {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
      <span>Aparência</span>
    </button>
  );
  return (
    <div className="app-shell">
      <a href="#conteudo" className="skip-link">
        Ir para o conteúdo
      </a>
      <aside className="rail">
        {marca}
        <nav aria-label="Principal">{principal.map(link)}</nav>
        <nav className="rail-account" aria-label="Conta">
          {conta.map(link)}
          {tema}
        </nav>
      </aside>
      <header className="mobile-bar">
        {marca}
        <nav aria-label="Conta">
          {tema}
          {conta.map(link)}
        </nav>
      </header>
      <main id="conteudo" className="app-main" tabIndex={-1}>
        {apiOffline && (
          <div className="notice" role="status">
            <WifiOff size={18} /> Servidor indisponível.{' '}
            <button
              disabled={verificando}
              onClick={async () => {
                setVerificando(true);
                try {
                  await verificarConexao();
                } finally {
                  setVerificando(false);
                }
              }}
            >
              {verificando ? 'Verificando…' : 'Reconectar'}
            </button>
          </div>
        )}
        {children}
      </main>
      <nav className="mobile-nav" aria-label="Principal">
        {principal.map(link)}
      </nav>
    </div>
  );
}
