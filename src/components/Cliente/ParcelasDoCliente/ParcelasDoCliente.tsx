import { useState } from "react";
import type ResumoClienteDTO from "../../../interface/ResumoClienteDTO";
import { moeda } from "../../../hooks/useAgenda";
import ParcelaRequests from "../../../fetch/ParcelaRequests";
import type ParcelaDTO from "../../../interface/ParcelaDTO";
import { useToast } from "../../../hooks/useToast";

interface Props {
  emprestimos: ResumoClienteDTO['emprestimos'];
  onRefresh: () => void;
}
function ParcelasDoCliente({emprestimos,onRefresh}: Props) {
  const toast = useToast();
  const [ocupado, setOcupado] = useState(false);

  async function marcarComoPaga(id_parcela: number) {
    if (ocupado) return;
    setOcupado(true);
    const sucesso = await toast.promise(
      ParcelaRequests.pagar(id_parcela),
      {
        loading: 'Processando pagamento...',
        success: '✅ Parcela paga com sucesso!',
        error: (err) => {
          if (err?.message) {
            return `❌ ${err.message}`;
          }
          return '❌ Erro ao pagar parcela. Tente novamente.';
        },
      }
    );

    setOcupado(false);
    if (sucesso) {
      onRefresh();
    }
  }

  async function desfazerPagamento(id_parcela: number) {
    if (ocupado) return;
    setOcupado(true);
    const sucesso = await toast.promise(
      ParcelaRequests.desfazerPagamento(id_parcela),
      {
        loading: 'Desfazendo pagamento...',
        success: '✅ Pagamento desfeito com sucesso!',
        error: (err) => {
          if (err?.message) {
            return `❌ ${err.message}`;
          }
          return '❌ Erro ao desfazer pagamento. Tente novamente.';
        },
      }
    );

    setOcupado(false);
    if (sucesso) {
      onRefresh();
    }
  }

  function getBadge(status: ParcelaDTO["status_parcela"]) {
    switch (status) {
      case "PAGA":
        return "bg-emerald-100 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20";
      case "ATRASADA":
        return "bg-red-100 dark:bg-red-500/10 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-500/20";
      default:
        return "bg-amber-100 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20";
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-foreground">Parcelas</h2>
      </div>

      {emprestimos.map((emp) => (
          <div
            key={emp.id_emprestimo}
            className="bg-card border border-border rounded-xl p-4 space-y-3 shadow-sm hover:shadow-md transition-all duration-200"
          >
            <div className="flex justify-between">
              <h3 className="font-semibold text-foreground">
                Empréstimo #{emp.id_emprestimo}
              </h3>
              <span className="text-sm text-muted-foreground">
                {moeda(emp.valor_emprestimo)}
              </span>
            </div>

            <div className="space-y-2">
              {emp.parcelas && emp.parcelas.length > 0 ? (
                emp.parcelas.map((p) => (
                  <div
                    key={p.id_parcela}
                    className="flex flex-wrap gap-2 justify-between items-center bg-muted/30 p-3 rounded-lg hover:bg-muted/50 transition-all"
                  >
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        Parcela {p.numero_parcela} - R$ {p.valor_parcela.toFixed(2)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Venc: {new Date(p.data_vencimento).toLocaleDateString("pt-BR")}
                      </p>
                      {p.data_pagamento && (
                        <p className="text-xs text-emerald-600 dark:text-emerald-400">
                          Pago em {new Date(p.data_pagamento).toLocaleDateString("pt-BR")}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      <span className={`text-xs px-2 py-1 rounded-full font-semibold ${getBadge(p.status_parcela)}`}>
                        {p.status_parcela}
                      </span>

                      {p.status_parcela !== "PAGA" ? (
                        <button
                          disabled={ocupado}
                          onClick={() => marcarComoPaga(p.id_parcela)}
                          className="min-h-11 text-xs bg-primary text-primary-foreground hover:opacity-90 px-3 py-1 rounded-lg font-medium transition-all"
                        >
                          Dar baixa
                        </button>
                      ) : (
                        <button
                          disabled={ocupado}
                          onClick={() => desfazerPagamento(p.id_parcela)}
                          className="min-h-11 text-xs bg-red-100 dark:bg-red-500/10 text-red-700 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-500/20 px-3 py-1 rounded-lg font-medium transition-all"
                        >
                          Desfazer
                        </button>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">Nenhuma parcela encontrada.</p>
              )}
            </div>
          </div>
        ))}

      {emprestimos.length === 0 && (
        <p className="text-muted-foreground">Nenhum empréstimo encontrado para este cliente.</p>
      )}
    </div>
  );
}

export default ParcelasDoCliente;