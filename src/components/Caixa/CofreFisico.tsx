import { useCallback, useEffect, useRef, useState } from 'react';
import { Banknote, Coins, History, Minus, Plus, Vault, X } from 'lucide-react';
import { BaseRequests } from '../../fetch/BaseRequests';
import { SERVER_CFG } from '../../appConfig';
import type { CofreFisicoDTO } from '../../interface/CaixaPessoalDTO';
import { moeda } from '../../hooks/useAgenda';

type Tipo = 'entrada' | 'saida';
type Grupo = 'Cédulas' | 'Moedas';
type Item = { valor: number; quantidade: number };
type Atividade = {
  id: number;
  tipo: Tipo;
  itens: Item[];
  total_centavos: number;
  criado_em: string;
};

class CofreRequests extends BaseRequests {
  private endpoint = SERVER_CFG.ENDPOINT_CAIXA_PESSOAL + '/cofre';
  obter() {
    return this.request<CofreFisicoDTO>(this.endpoint);
  }
  historico() {
    return this.request<Atividade[]>(this.endpoint + '/atividades');
  }
  registrar(tipo: Tipo, itens: Item[]) {
    return this.request(this.endpoint + '/atividades', {
      method: 'POST',
      body: JSON.stringify({ tipo, itens }),
    });
  }
}
const api = new CofreRequests();
function escolher(cofre: CofreFisicoDTO, grupo: Grupo) {
  return cofre.cedulas
    .filter((c) => c.valor_cedula >= 2 === (grupo === 'Cédulas'))
    .sort((a, b) => b.valor_cedula - a.valor_cedula);
}
function Seletor({ valor, mudar }: { valor: Grupo; mudar: (g: Grupo) => void }) {
  return (
    <div className="segment" role="group" aria-label="Tipo de dinheiro">
      {(['Cédulas', 'Moedas'] as const).map((g) => (
        <button key={g} type="button" aria-pressed={g === valor} onClick={() => mudar(g)}>
          {g === 'Cédulas' ? <Banknote size={18} /> : <Coins size={18} />} {g}
        </button>
      ))}
    </div>
  );
}

function Movimento({
  tipo,
  cofre,
  inicial,
  fechar,
  concluir,
}: {
  tipo: Tipo;
  cofre: CofreFisicoDTO;
  inicial: Grupo;
  fechar: () => void;
  concluir: () => Promise<void>;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [grupo, setGrupo] = useState(inicial);
  const [quantidades, setQuantidades] = useState<Record<number, number>>({});
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  const itens = Object.entries(quantidades)
    .filter(([, q]) => q > 0)
    .map(([v, quantidade]) => ({ valor: Number(v), quantidade }));
  const total = itens.reduce((s, i) => s + Math.round(i.valor * 100) * i.quantidade, 0) / 100;
  async function salvar() {
    if (salvando || !itens.length) return;
    setSalvando(true);
    setErro('');
    const res = await api.registrar(tipo, itens);
    if (res.sucesso) {
      await concluir();
      return;
    }
    setErro(res.erro || 'Não foi possível registrar a movimentação.');
    setSalvando(false);
  }
  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby="titulo-movimento"
      onCancel={(e) => {
        e.preventDefault();
        if (!salvando) fechar();
      }}
    >
      <div className="sheet-head">
        <h2 id="titulo-movimento">
          {tipo === 'entrada' ? 'Adicionar ao cofre' : 'Retirar do cofre'}
        </h2>
        <button className="icon-button" aria-label="Fechar" onClick={fechar} disabled={salvando}>
          <X size={19} />
        </button>
      </div>
      <fieldset disabled={salvando} className="sheet-body">
        <Seletor valor={grupo} mudar={setGrupo} />
        {escolher(cofre, grupo).map((c) => {
          const valor = c.valor_cedula,
            q = quantidades[valor] || 0;
          const max = tipo === 'saida' ? Math.min(100000, c.quantidade) : 100000;
          const mudar = (n: number) =>
            setQuantidades((prev) => ({
              ...prev,
              [valor]: Math.min(max, Math.max(0, Math.floor(n) || 0)),
            }));
          return (
            <div className="count-row" key={valor}>
              <div>
                <strong>{moeda(valor)}</strong>
                <small>{c.quantidade} no cofre</small>
              </div>
              <div className="counter">
                <button
                  type="button"
                  aria-label={'Diminuir ' + moeda(valor)}
                  disabled={!q}
                  onClick={() => mudar(q - 1)}
                >
                  <Minus size={17} />
                </button>
                <input
                  aria-label={'Quantidade de ' + moeda(valor)}
                  type="number"
                  min={0}
                  max={max}
                  inputMode="numeric"
                  placeholder="0"
                  value={q || ''}
                  onChange={(e) => mudar(e.target.valueAsNumber)}
                />
                <button
                  type="button"
                  aria-label={'Aumentar ' + moeda(valor)}
                  disabled={q >= max}
                  onClick={() => mudar(q + 1)}
                >
                  <Plus size={17} />
                </button>
              </div>
            </div>
          );
        })}
      </fieldset>
      {erro && (
        <p role="alert" className="px-4 py-2 text-sm text-destructive">
          {erro}
        </p>
      )}
      <div className="sheet-foot">
        <div>
          <small>Total da {tipo === 'entrada' ? 'entrada' : 'retirada'}</small>
          <b aria-live="polite">{moeda(total)}</b>
        </div>
        <button
          className="btn-primary"
          disabled={salvando || !itens.length}
          onClick={() => void salvar()}
        >
          {salvando ? 'Salvando…' : 'Registrar'}
        </button>
      </div>
    </dialog>
  );
}

export default function CofreFisico() {
  const [cofre, setCofre] = useState<CofreFisicoDTO>();
  const [atividades, setAtividades] = useState<Atividade[]>();
  const [erro, setErro] = useState('');
  const [erroHistorico, setErroHistorico] = useState(false);
  const [grupo, setGrupo] = useState<Grupo>('Cédulas');
  const [tipo, setTipo] = useState<Tipo | null>(null);
  const [aviso, setAviso] = useState('');
  const [limite, setLimite] = useState(5);
  const carregar = useCallback(async () => {
    const [saldo, hist] = await Promise.all([api.obter(), api.historico()]);
    if (saldo.sucesso && saldo.dados) {
      setCofre(saldo.dados);
      setErro('');
    } else {
      setCofre(undefined);
      setErro(saldo.erro || 'Não foi possível carregar o cofre.');
    }
    setErroHistorico(!hist.sucesso);
    setAtividades(hist.dados);
  }, []);
  useEffect(() => {
    void Promise.resolve().then(carregar);
  }, [carregar]);
  const GrupoIcon = grupo === 'Cédulas' ? Banknote : Coins;
  return (
    <div className="page-stack">
      <header className="page-title">
        <h1>Cofre físico</h1>
      </header>
      {erro && (
        <div className="notice" role="alert">
          {erro}
          <button onClick={() => void carregar()}>Tentar novamente</button>
        </div>
      )}
      <div className="workspace-grid">
        <div className="page-stack">
          <section className="balance">
            <p className="balance-label">
              <Vault size={21} /> Total guardado
            </p>
            <strong>{cofre ? moeda(cofre.total) : '—'}</strong>
            <div className="flex flex-wrap gap-2">
              <button
                className="hero-action"
                disabled={!cofre}
                onClick={() => {
                  setAviso('');
                  setTipo('entrada');
                }}
              >
                <Plus size={18} />
                Adicionar
              </button>
              <button
                className="hero-action secondary"
                disabled={!cofre}
                onClick={() => {
                  setAviso('');
                  setTipo('saida');
                }}
              >
                <Minus size={18} />
                Retirar
              </button>
            </div>
          </section>
          {aviso && (
            <p role="status" className="text-sm font-semibold text-primary">
              {aviso}
            </p>
          )}
          <section className="panel">
            <div className="section-heading">
              <h2>Dinheiro guardado</h2>
            </div>
            <Seletor valor={grupo} mudar={setGrupo} />
            {cofre ? (
              escolher(cofre, grupo).map((c) => (
                <div className="count-row" key={c.valor_cedula}>
                  <span className="denom">
                    <GrupoIcon size={19} />
                    <strong>{moeda(c.valor_cedula)}</strong>
                  </span>
                  <span>
                    {c.quantidade}{' '}
                    {grupo === 'Cédulas'
                      ? c.quantidade === 1
                        ? 'nota'
                        : 'notas'
                      : c.quantidade === 1
                        ? 'moeda'
                        : 'moedas'}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-muted-foreground">
                {erro ? 'Contagem indisponível.' : 'Carregando…'}
              </p>
            )}
          </section>
        </div>
        <section className="panel">
          <div className="section-heading">
            <h2>Histórico do cofre</h2>
            <History size={20} />
          </div>
          {erroHistorico ? (
            <div className="notice" role="alert">
              Histórico indisponível.
              <button onClick={() => void carregar()}>Tentar novamente</button>
            </div>
          ) : !atividades ? (
            <p role="status">Carregando…</p>
          ) : !atividades.length ? (
            <div className="empty">
              <History size={28} />
              <p>Nenhuma movimentação registrada.</p>
            </div>
          ) : (
            atividades.slice(0, limite).map((a) => (
              <div key={a.id} className="money-row">
                <div>
                  <b>{a.tipo === 'entrada' ? 'Entrada' : 'Retirada'}</b>
                  <small>
                    {new Date(a.criado_em).toLocaleString('pt-BR', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </small>
                  <p className="mt-1 text-sm">
                    {a.itens.map((i) => i.quantidade + ' × ' + moeda(i.valor)).join(' · ')}
                  </p>
                </div>
                <b className="shrink-0">
                  {a.tipo === 'entrada' ? '+' : '−'} {moeda(a.total_centavos / 100)}
                </b>
              </div>
            ))
          )}
          {atividades && atividades.length > limite && (
            <button className="text-action" onClick={() => setLimite(limite + 10)}>
              Ver mais movimentações
            </button>
          )}
        </section>
      </div>
      {cofre && tipo && (
        <Movimento
          tipo={tipo}
          cofre={cofre}
          inicial={grupo}
          fechar={() => setTipo(null)}
          concluir={async () => {
            await carregar();
            setTipo(null);
            setAviso('Movimentação registrada.');
          }}
        />
      )}
    </div>
  );
}
