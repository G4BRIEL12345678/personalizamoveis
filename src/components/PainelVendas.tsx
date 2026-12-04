import React, { useMemo, useState } from 'react';
import { Pedido } from '../types/personaliza';
import { formatarMoeda } from '../utils/metrics';

interface PainelVendasProps {
  pedidos: Pedido[];
}

export function PainelVendas({ pedidos }: PainelVendasProps) {
  const [de, setDe] = useState('');
  const [ate, setAte] = useState('');
  const [vendedor, setVendedor] = useState('');
  const [canal, setCanal] = useState('');
  const [incluirTeste, setIncluirTeste] = useState(false);

  const filtrados = useMemo(() => {
    return pedidos.filter((p) => {
      if (!incluirTeste && p.modoTeste) return false;
      if (p.status === 'Rascunho') return false;
      if (de && p.dataVenda < de) return false;
      if (ate && p.dataVenda > ate) return false;
      if (vendedor && !p.vendedor.toLowerCase().includes(vendedor.toLowerCase())) return false;
      if (canal && !p.canalVenda.toLowerCase().includes(canal.toLowerCase())) return false;
      return true;
    });
  }, [pedidos, de, ate, vendedor, canal, incluirTeste]);

  const vendasAtivas = useMemo(
    () => filtrados.filter((p) => p.status !== 'Cancelado'),
    [filtrados]
  );
  const cancelados = useMemo(
    () => filtrados.filter((p) => p.status === 'Cancelado'),
    [filtrados]
  );

  const vendidoLiquido = vendasAtivas.reduce((acc, p) => acc + p.valorTotalVendido, 0);
  const ticketMedio = vendasAtivas.length > 0 ? vendidoLiquido / vendasAtivas.length : 0;
  const valorCancelado = cancelados.reduce((acc, p) => acc + p.valorTotalVendido, 0);

  const porVendedor = useMemo(() => {
    const mapa = new Map<string, { qtd: number; total: number }>();
    vendasAtivas.forEach((p) => {
      const k = p.vendedor || 'Não informado';
      const atual = mapa.get(k) || { qtd: 0, total: 0 };
      mapa.set(k, { qtd: atual.qtd + 1, total: atual.total + p.valorTotalVendido });
    });
    return Array.from(mapa.entries()).sort((a, b) => b[1].total - a[1].total);
  }, [vendasAtivas]);

  const porCanal = useMemo(() => {
    const mapa = new Map<string, { qtd: number; total: number }>();
    vendasAtivas.forEach((p) => {
      const k = p.canalVenda || 'Não informado';
      const atual = mapa.get(k) || { qtd: 0, total: 0 };
      mapa.set(k, { qtd: atual.qtd + 1, total: atual.total + p.valorTotalVendido });
    });
    return Array.from(mapa.entries()).sort((a, b) => b[1].total - a[1].total);
  }, [vendasAtivas]);

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="text-2xl font-bold text-[#3E2723]">Painel de vendas</h1>
        <p className="text-sm text-[#795548]">
          Uma visão real do período, sem confundir pedido vendido com faturamento ou recebimento.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-[#E5DDD5] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
        <div>
          <label className="block text-xs font-medium text-[#5D4037] mb-1">De</label>
          <input
            type="date"
            value={de}
            onChange={(e) => setDe(e.target.value)}
            className="w-full rounded-lg border border-[#D7CCC8] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#5D4037] mb-1">Até</label>
          <input
            type="date"
            value={ate}
            onChange={(e) => setAte(e.target.value)}
            className="w-full rounded-lg border border-[#D7CCC8] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#5D4037] mb-1">Vendedor</label>
          <input
            type="text"
            value={vendedor}
            onChange={(e) => setVendedor(e.target.value)}
            placeholder="Filtrar vendedor..."
            className="w-full rounded-lg border border-[#D7CCC8] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#5D4037] mb-1">Canal</label>
          <input
            type="text"
            value={canal}
            onChange={(e) => setCanal(e.target.value)}
            placeholder="Filtrar canal..."
            className="w-full rounded-lg border border-[#D7CCC8] px-3 py-2 text-sm"
          />
        </div>
        <label className="inline-flex items-center gap-2 text-xs text-[#5D4037] pb-2.5 cursor-pointer">
          <input
            type="checkbox"
            checked={incluirTeste}
            onChange={(e) => setIncluirTeste(e.target.checked)}
            className="rounded accent-purple-700"
          />
          Incluir pedidos TESTE
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="bg-white rounded-xl border border-[#E5DDD5] p-4">
          <div className="text-xs text-[#8D6E63]">Vendido líquido</div>
          <div className="text-xl font-bold text-[#3E2723] mt-1">
            {formatarMoeda(vendidoLiquido)}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-[#E5DDD5] p-4">
          <div className="text-xs text-[#8D6E63]">Pedidos vendidos</div>
          <div className="text-xl font-bold text-[#3E2723] mt-1">{vendasAtivas.length}</div>
        </div>
        <div className="bg-white rounded-xl border border-[#E5DDD5] p-4">
          <div className="text-xs text-[#8D6E63]">Ticket médio</div>
          <div className="text-xl font-bold text-[#3E2723] mt-1">
            {formatarMoeda(ticketMedio)}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-[#E5DDD5] p-4">
          <div className="text-xs text-[#8D6E63]">Cancelado (separado)</div>
          <div className="text-xl font-bold text-red-700 mt-1">
            {formatarMoeda(valorCancelado)}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-[#E5DDD5] p-4">
          <div className="text-xs text-[#8D6E63]">Pedidos cancelados</div>
          <div className="text-xl font-bold text-red-700 mt-1">{cancelados.length}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-[#E5DDD5] p-5 space-y-3">
          <h2 className="text-sm font-bold text-[#3E2723]">Por vendedor</h2>
          {porVendedor.length === 0 ? (
            <p className="text-xs text-[#8D6E63]">Sem distribuição disponível neste período.</p>
          ) : (
            <div className="divide-y divide-[#EFE9E1] text-sm">
              {porVendedor.map(([nome, dados]) => (
                <div key={nome} className="py-2 flex justify-between">
                  <span>
                    {nome} <span className="text-xs text-[#8D6E63]">({dados.qtd} ped.)</span>
                  </span>
                  <span className="font-semibold text-[#3E2723]">
                    {formatarMoeda(dados.total)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-[#E5DDD5] p-5 space-y-3">
          <h2 className="text-sm font-bold text-[#3E2723]">Por canal</h2>
          {porCanal.length === 0 ? (
            <p className="text-xs text-[#8D6E63]">Sem distribuição disponível neste período.</p>
          ) : (
            <div className="divide-y divide-[#EFE9E1] text-sm">
              {porCanal.map(([nome, dados]) => (
                <div key={nome} className="py-2 flex justify-between">
                  <span>
                    {nome} <span className="text-xs text-[#8D6E63]">({dados.qtd} ped.)</span>
                  </span>
                  <span className="font-semibold text-[#3E2723]">
                    {formatarMoeda(dados.total)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="p-3.5 rounded-xl bg-[#EFE9E1] text-xs text-[#5D4037]">
        Valor vendido não é valor faturado ou recebido. Pedidos TESTE e rascunhos não representam
        vendas reais.
      </div>
    </div>
  );
}