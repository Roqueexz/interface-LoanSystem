import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Save,
  Loader2,
  User,
  Phone,
  MapPin,
} from "lucide-react";

import ClienteRequests from "../../../fetch/ClienteRequests";
import type ClienteDTO from "../../../interface/ClienteDTO";
import { useToast } from "../../../hooks/useToast";
import { SkeletonDetalhes } from "../../../ui/Skeleton";

const ESTADOS_POPULARES = ["SP", "RJ", "MG", "PR", "RS", "SC", "BA", "PE", "CE", "GO", "DF", "ES"];

function FormEditarCliente() {
  const navigate = useNavigate();
  const { id } = useParams();
  const toast = useToast();

  const [loading, setLoading] = useState(true);
  const [salvando, setSalvando] = useState(false);

  const [formData, setFormData] = useState<ClienteDTO>({
    nome_cliente: "",
    sobrenome_cliente: "",
    telefone: "",
    cidade: "",
    estado: "",
    status_cliente: true,
  });

  async function carregarCliente() {
    if (!id) return;

    setLoading(true);
    const cliente = await ClienteRequests.obterClientePorId(Number(id));

    if (cliente) {
      setFormData(cliente);
    }

    setLoading(false);
  }

  useEffect(() => {
    carregarCliente();
  }, [id]);

  function formatarTelefone(valor: string) {
    const digitos = valor.replace(/\D/g, "").slice(0, 11);
    if (digitos.length <= 2) return digitos ? `(${digitos}` : "";
    if (digitos.length <= 7) return `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`;
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
  }

  function handleChange(
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value } = e.target;

    if (name === "telefone") {
      setFormData((prev) => ({
        ...prev,
        telefone: formatarTelefone(value),
      }));
      return;
    }

    if (name === "estado") {
      setFormData((prev) => ({
        ...prev,
        estado: value.toUpperCase().slice(0, 2),
      }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    if (!id) return;

    setSalvando(true);

    const sucesso = await toast.promise(
      ClienteRequests.atualizarCliente(Number(id), formData),
      {
        loading: "Atualizando cliente...",
        success: "✅ Cliente atualizado com sucesso!",
        error: (err) =>
          err?.message ? `❌ ${err.message}` : "❌ Erro ao atualizar cliente. Tente novamente.",
      }
    );

    setSalvando(false);

    if (sucesso) {
      navigate("/clientes");
    }
  }

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <SkeletonDetalhes />
      </div>
    );
  }


  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* HEADER */}
      <div className="flex items-center gap-3">
        <button
          aria-label="Voltar" onClick={() => navigate("/clientes")}
          className="p-2.5 rounded-xl hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-extrabold text-foreground tracking-tight">Editar Cliente</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Atualizando dados do cliente #{id}
          </p>
        </div>
      </div>

      {/* FORMULARIO */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* SECTION 1: DADOS PESSOAIS */}
        <div className="bg-card rounded-2xl shadow-sm border border-border p-5 sm:p-6 space-y-5">
          <h2 className="text-base font-bold text-foreground pb-3 border-b border-border flex items-center gap-2">
            <User size={18} className="text-primary" /> Dados Pessoais
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="nome_cliente" className="block mb-1.5 text-xs font-bold uppercase tracking-wider text-foreground">
                Nome *
              </label>
              <input
                type="text"
                required
                id="nome_cliente" name="nome_cliente"
                value={formData.nome_cliente}
                onChange={handleChange}
                className="w-full px-4 py-3 text-base bg-input-background border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
                placeholder="Nome"
              />
            </div>

            <div>
              <label htmlFor="sobrenome_cliente" className="block mb-1.5 text-xs font-bold uppercase tracking-wider text-foreground">
                Sobrenome *
              </label>
              <input
                type="text"
                required
                id="sobrenome_cliente" name="sobrenome_cliente"
                value={formData.sobrenome_cliente}
                onChange={handleChange}
                className="w-full px-4 py-3 text-base bg-input-background border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
                placeholder="Sobrenome"
              />
            </div>
          </div>
        </div>

        {/* SECTION 2: CONTATO */}
        <div className="bg-card rounded-2xl shadow-sm border border-border p-5 sm:p-6 space-y-5">
          <h2 className="text-base font-bold text-foreground pb-3 border-b border-border flex items-center gap-2">
            <Phone size={18} className="text-primary" /> Contato & WhatsApp
          </h2>

          <div>
            <label htmlFor="telefone" className="block mb-1.5 text-xs font-bold uppercase tracking-wider text-foreground">
              Telefone / Celular (WhatsApp) *
            </label>
            <input
              type="text"
              inputMode="tel"
              required
              id="telefone" name="telefone"
              value={formData.telefone}
              onChange={handleChange}
              className="w-full px-4 py-3 text-base bg-input-background border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all font-medium"
              placeholder="(11) 99999-9999"
              maxLength={15}
            />
          </div>
        </div>

        {/* SECTION 3: LOCALIZACAO */}
        <div className="bg-card rounded-2xl shadow-sm border border-border p-5 sm:p-6 space-y-5">
          <h2 className="text-base font-bold text-foreground pb-3 border-b border-border flex items-center gap-2">
            <MapPin size={18} className="text-primary" /> Localização
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="cidade" className="block mb-1.5 text-xs font-bold uppercase tracking-wider text-foreground">
                Cidade *
              </label>
              <input
                type="text"
                required
                id="cidade" name="cidade"
                value={formData.cidade}
                onChange={handleChange}
                className="w-full px-4 py-3 text-base bg-input-background border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
                placeholder="Cidade"
              />
            </div>

            <div>
              <label htmlFor="estado" className="block mb-1.5 text-xs font-bold uppercase tracking-wider text-foreground">
                Estado (UF) *
              </label>
              <input
                type="text"
                required
                id="estado" name="estado"
                value={formData.estado}
                onChange={handleChange}
                className="w-full px-4 py-3 text-base bg-input-background border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all uppercase font-bold tracking-wider"
                maxLength={2}
                placeholder="SP"
              />

              <div className="flex gap-1.5 mt-2 flex-wrap">
                {ESTADOS_POPULARES.map((uf) => (
                  <button
                    key={uf}
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, estado: uf }))}
                    className={`px-2.5 py-1 text-xs font-bold rounded-lg border transition-all ${
                      formData.estado === uf
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-muted/40 border-border text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {uf}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ACTIONS */}
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate("/clientes")}
            className="flex-1 py-3.5 px-4 border border-border bg-card text-foreground font-bold rounded-xl hover:bg-muted transition-all text-sm"
          >
            Cancelar
          </button>

          <button
            type="submit"
            disabled={salvando}
            className="flex-1 py-3.5 px-4 bg-primary text-primary-foreground font-bold rounded-xl hover:opacity-90 transition-all shadow-md flex items-center justify-center gap-2 text-sm disabled:opacity-50"
          >
            {salvando ? (
              <>
                <Loader2 size={18} className="animate-spin" /> Salvando...
              </>
            ) : (
              <>
                <Save size={18} /> Salvar Alterações
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default FormEditarCliente;