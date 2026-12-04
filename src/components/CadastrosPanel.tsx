import React, { useState } from 'react';
import { Plus, CheckCircle2, XCircle } from 'lucide-react';
import { CategoriaCadastro, ItemCadastro } from '../types/personaliza';

interface CadastrosPanelProps {
  cadastros: Record<CategoriaCadastro, ItemCadastro[]>;
  podeEditar: boolean;
  onAtualizarCategoria: (categoria: CategoriaCadastro, itens: ItemCadastro[]) => Promise<void>;
}

const ABAS_CADASTRO: { key: CategoriaCadastro; label: string; temContato?: boolean }[] = [
  { key: 'vendedores', label: 'Vendedores', temContato: true },
  { key: 'clientes', label: 'Clientes', temContato: true },
  { key: 'produtos', label: 'Produtos' },
  { key: 'materiais', label: 'Materiais' },
  { key: 'cores', label: 'Cores' },
  { key: 'acabamentos', label: 'Acabamentos' },
  { key: 'componentes', label: 'Componentes' },
  { key: 'canaisVenda', label: 'Canais de Venda' },
  { key: 'formasEntrega', label: 'Formas de Entrega' },
  { key: 'tiposMontagem', label: 'Montagem' },
];

export function CadastrosPanel({
  cadastros,
  podeEditar,
  onAtualizarCategoria,
}: CadastrosPanelProps) {
  const [abaAtiva, setAbaAtiva] = useState<CategoriaCadastro>('vendedores');
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [email, setEmail] = useState('');
  const [salvando, setSalvando] = useState(false);

  const configAba = ABAS_CADASTRO.find((a) => a.key === abaAtiva)!;
  const itens = cadastros[abaAtiva] || [];

  async function handleAdicionar(e: React.FormEvent) {
    e.preventDefault();
    if (!nome.trim() || !podeEditar) return;
    setSalvando(true);
    try {
      const novo: ItemCadastro = {
        id: `${abaAtiva}-${Date.now()}`,
        nome: nome.trim(),
        telefone: telefone.trim() || undefined,
        email: email.trim().toLowerCase() || undefined,
        ativo: true,
      };
      await onAtualizarCategoria(abaAtiva, [...itens, novo]);
      setNome('');
      setTelefone('');
      setEmail('');
    } finally {
      setSalvando(false);
    }
  }

  async function handleAlternarStatus(id: string) {
    if (!podeEditar) return;
    const atualizados = itens.map((it) =>
      it.id === id ? { ...it, ativo: !it.ativo } : it
    );
    await onAtualizarCategoria(abaAtiva, atualizados);
  }

  return (
    <div className="space-y-5 max-w-6xl">
      <div>
        <h1 className="text-2xl font-bold text-[#3E2723]">Cadastros</h1>
        <p className="text-sm text-[#795548]">
          Gerencie vendedores, clientes, produtos e especificações. Itens inativos não aparecem em
          novos pedidos, mas ficam preservados no histórico.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {ABAS_CADASTRO.map((aba) => (
          <button
            key={aba.key}
            type="button"
            onClick={() => setAbaAtiva(aba.key)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
              abaAtiva === aba.key
                ? 'bg-[#4E342E] text-white border-[#4E342E]'
                : 'bg-white text-[#5D4037] border-[#E5DDD5] hover:bg-[#FAF7F4]'
            }`}
          >
            {aba.label} ({(cadastros[aba.key] || []).filter((x) => x.ativo).length})
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-[#E5DDD5] p-6 space-y-5">
        <h2 className="text-base font-bold text-[#3E2723]">{configAba.label}</h2>

        {podeEditar && (
          <form
            onSubmit={handleAdicionar}
            className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end"
          >
            <div className={configAba.temContato ? '' : 'md:col-span-3'}>
              <label className="block text-xs font-medium text-[#5D4037] mb-1">
                Nome *
              </label>
              <input
                type="text"
                required
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder={`Adicionar em ${configAba.label.toLowerCase()}...`}
                className="w-full rounded-lg border border-[#D7CCC8] px-3 py-2 text-sm"
              />
            </div>

            {configAba.temContato && (
              <>
                <div>
                  <label className="block text-xs font-medium text-[#5D4037] mb-1">
                    Telefone / WhatsApp
                  </label>
                  <input
                    type="text"
                    value={telefone}
                    onChange={(e) => setTelefone(e.target.value)}
                    placeholder="(32) 99999-9999"
                    className="w-full rounded-lg border border-[#D7CCC8] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5D4037] mb-1">
                    E-mail
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="contato@empresa.com"
                    className="w-full rounded-lg border border-[#D7CCC8] px-3 py-2 text-sm"
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={salvando}
              className="inline-flex items-center justify-center gap-2 bg-[#4E342E] hover:bg-[#3E2723] text-white text-sm font-medium px-4 py-2 rounded-lg transition disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              {salv