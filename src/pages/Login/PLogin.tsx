import { Link, Navigate, useLocation } from 'react-router-dom';
import { Vault } from 'lucide-react';
import FormLogin from '../../components/Login/FormLogin/FormLogin';
import InstalarApp from '../../components/Common/InstalarApp';

export default function PLogin({ autenticado, onLoginSuccess }: { autenticado: boolean; onLoginSuccess: () => void }) {
  const destino = useLocation().state?.retorno;
  if (autenticado) {
    // O retorno é criado pela rota protegida com o caminho interno original.
    const interno = typeof destino === 'string' && destino.startsWith('/') && !destino.startsWith('//') && !destino.includes('\\');
    return <Navigate to={interno ? destino : '/inicio'} replace />;
  }
  return (
    <main className="public-page">
      <div className="public-wrap">
        <div className="balance public-identity">
          <Link to="/" className="brand">
            <span>
              <Vault size={23} />
            </span>
            LoanSystem
          </Link>
          <p>Cofre físico e recebimentos</p>
        </div>
        <div className="public-form">
          <FormLogin onLoginSuccess={onLoginSuccess} />
          <InstalarApp />
        </div>
      </div>
    </main>
  );
}
