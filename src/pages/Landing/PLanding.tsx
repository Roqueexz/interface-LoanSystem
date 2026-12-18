import { Link } from 'react-router-dom';
import { ArrowRight, Vault } from 'lucide-react';
import InstalarApp from '../../components/Common/InstalarApp';

export default function PLanding() {
  return (
    <main className="public-page">
      <div className="public-wrap">
        <div className="balance public-identity">
          <div className="brand">
            <span>
              <Vault size={23} />
            </span>
            LoanSystem
          </div>
          <h1>Cofre físico e recebimentos</h1>
        </div>
        <section className="panel public-form">
          <h2>Acesse sua conta</h2>
          <p className="text-muted-foreground">
            Conte suas notas e moedas, consulte clientes e acompanhe as próximas parcelas.
          </p>
          <Link to="/inicio" className="btn-primary">
            Abrir LoanSystem <ArrowRight size={18} />
          </Link>
          <InstalarApp />
        </section>
      </div>
    </main>
  );
}
