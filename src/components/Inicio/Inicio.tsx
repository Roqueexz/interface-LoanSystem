import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarClock,
  CalendarDays,
  CircleAlert,
  Eye,
  EyeOff,
  HandCoins,
  Vault,
} from 'lucide-react';
import { useCofre } from '../../hooks/useCofre';
import { dataLocal, moeda, useAgenda } from '../../hooks/useAgenda';

export default function Inicio() {
  const cofre = useCofre();
  const { parcelas, carregando, erro } = useAgenda();
  const [oculto, setOculto] = useState(() => localStorage.getItem('ocultar_saldo') === 'sim');
  const hoje = dataLocal();
  const proximas = parcelas.filter((p) => p.vencimento >= hoje).slice(0, 5);
  const nome = (localStorage.getItem('nome') || '').trim().split(' ')[0];
  return (
    <div className="page-stack">
      <header className="page-title">
        <p>
          {new Date().toLocaleDateString('pt-BR', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
          })}
        </p>
        <h1>Olá{nome ? ', ' + nome : ''}.</h1>
      </header>
      <div className="workspace-grid">
        <div className="page-stack">
          <section className="balance">
            <div className="balance-label">
              <Vault size={21} /> Total no cofre{' '}
              <button
                aria-label={oculto ? 'Mostrar saldo' : 'Ocultar saldo'}
                onClick={() => {
                  setOculto(!oculto);
                  localStorage.setItem('ocultar_saldo', oculto ? 'não' : 'sim');
                }}
              >
                {oculto ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
            <strong>
              {oculto
                ? '••••••'
                : cofre.erro
                  ? 'Indisponível'
                  : cofre.carregando
                    ? '—'
                    : moeda(cofre.total)}
            </strong>
            <Link className="hero-action" to="/caixa">
              Abrir cofre <ArrowRight size={18} />
            </Link>
          </section>
          <div className="metric-grid">
            {[
              {
                label: 'Vencem hoje',
                quantidade: parcelas.filter((p) => p.vencimento === hoje).length,
                Icon: CalendarClock,
                to: '/calendario',
              },
              {
                label: 'Em atraso',
                quantidade: parcelas.filter((p) => p.vencimento < hoje).length,
                Icon: CircleAlert,
                to: '/calendario#atrasadas',
              },
            ].map(({ label, quantidade, Icon, to }) => (
              <Link className="panel metric" key={label} to={to}>
                <Icon size={20} />
                <span>{label}</span>
                <strong>{carregando || erro ? '—' : quantidade}</strong>
              </Link>
            ))}
          </div>
        </div>
        <section className="panel">
          <div className="section-heading">
            <h2>Próximos recebimentos</h2>
            <CalendarDays size={20} />
          </div>
          {erro ? (
            <p role="alert">{erro}</p>
          ) : carregando ? (
            <p role="status">Carregando…</p>
          ) : proximas.length === 0 ? (
            <div className="empty">
              <HandCoins size={28} />
              <p>Nenhuma parcela a vencer.</p>
            </div>
          ) : (
            proximas.map((p) => (
              <Link className="money-row" key={p.id_parcela} to={'/clientes/' + p.id_cliente}>
                <div>
                  <b>
                    {p.nome} {p.sobrenome}
                  </b>
                  <small>{new Date(p.vencimento + 'T12:00:00').toLocaleDateString('pt-BR')}</small>
                </div>
                <b>{moeda(p.valor)}</b>
              </Link>
            ))
          )}
          <Link className="text-action" to="/calendario">
            Ver agenda <ArrowRight size={16} />
          </Link>
        </section>
      </div>
    </div>
  );
}
