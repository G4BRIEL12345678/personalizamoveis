import React, { useState } from 'react';
import { Lock, ShieldCheck, AlertCircle, PlayCircle, Mail } from 'lucide-react';
import { isFirebaseConfigured } from '../lib/firebase';
import { PerfilUsuario } from '../types/personaliza';

interface LoginScreenProps {
  onLoginGoogle: () => Promise<void>;
  onLoginEmailSenha: (email: string, senha: string) => Promise<void>;
  onEntrarModoDemo: (perfil: PerfilUsuario) => void;
  erroAuth: string | null;
  carregando: boolean;
}

export function LoginScreen({
  onLoginGoogle,
  onLoginEmailSenha,
  onEntrarModoDemo,
  erroAuth,
  carregando,
}: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarEmailSenha, setMostrarEmailSenha] = useState(false);

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !senha) return;
    await onLoginEmailSenha(email, senha);
  }

  return (
    <div className="min-h-screen bg-[#F6F3EE] flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 bg-white rounded-2xl border border-[#E5DDD5] shadow-sm overflow-hidden">
        {/* Painel esquerdo — Identidade */}
        <div className="bg-[#3E2723] text-white p-8 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 bg-white/10 px-3 py-1 rounded-full text-xs font-medium tracking-wide mb-6">
              <ShieldCheck className="w-4 h-4 text-[#D7CCC8]" />
              ACESSO RESTRITO — 5 CONTAS AUTORIZADAS
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Personaliza</h1>
            <p className="text-xs uppercase tracking-[0.2em] text-[#D7CCC8] mt-1">
              Central de Pedidos e Produção
            </p>
            <p className="text-sm text-[#EFE9E1]/85 mt-6 leading-relaxed">
              Gestão completa do ciclo de vida dos pedidos personalizados: venda, análise técnica,
              produção, expedição, entrega, Lead Time Interno e indicador OTIF.
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-white/15 space-y-2 text-xs text-[#D7CCC8]">
            <p className="font-semibold text-white">Perfis configuráveis no sistema:</p>
            <p>• Logins 1 e 2: Operacional (produção, expedição e entregas)</p>
            <p>• Login 3: Análise Técnica (aprovação e liberação)</p>
            <p>• Logins 4 e 5: Comercial (vendas, cadastros e painel comercial)</p>
            <p>• Administrador Principal: Gestão total e controle de acessos</p>
          </div>
        </div>

        {/* Painel direito — Autenticação */}
        <div className="p-8 flex flex-col justify-center space-y-6">
          <div>
            <h2 className="text-xl font-bold text-[#3E2723]">Entrar no sistema</h2>
            <p className="text-sm text-[#795548] mt-1">
              Somente os endereços Gmail cadastrados pelo administrador possuem acesso.
            </p>
          </div>

          {erroAuth && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{erroAuth}</span>
            </div>
          )}

          {isFirebaseConfigured ? (
            <div className="space-y-4">
              <button
                type="button"
                disabled={carregando}
                onClick={onLoginGoogle}
                className="w-full flex items-center justify-center gap-3 bg-[#4E342E] hover:bg-[#3E2723] text-white font-medium py-3 px-4 rounded-xl transition disabled:opacity-50"
              >
                <Lock className="w-4 h-4" />
                {carregando ? 'Verificando acesso...' : 'Entrar com conta Google (Gmail)'}
              </button>

              <button
                type="button"
                onClick={() => setMostrarEmailSenha((v) => !v)}
                className="w-full text-xs text-[#6D4C41] hover:underline flex items-center justify-center gap-1.5"
              >
                <Mail className="w-3.5 h-3.5" />
                {mostrarEmailSenha ? 'Ocultar login por e-mail e senha' : 'Usar e-mail e senha'}
              </button>

              {mostrarEmailSenha && (
                <form onSubmit={handleEmailSubmit} className="space-y-3 pt-2 border-t border-[#EFE9E1]">
                  <div>
                    <label className="block text-xs font-medium text-[#5D4037] mb-1">E-mail</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="seu.email@gmail.com"
                      className="w-full rounded-lg border border-[#D7CCC8] px-3 py-2 text-sm focus:outline-none focus:border-[#4E342E]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#5D4037] mb-1">Senha</label>
                    <input
                      type="password"
                      required
                      value={senha}
                      onChange={(e) => setSenha(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-lg border border-[#D7CCC8] px-3 py-2 text-sm focus:outline-none focus:border-[#4E342E]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={carregando}
                    className="w-full bg-[#6D4C41] hover:bg-[#4E342E] text-white text-sm font-medium py-2.5 rounded-lg transition disabled:opacity-50"
                  >
                    Entrar com e-mail e senha
                  </button>
                </form>
              )}
            </div>
          ) : (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs leading-relaxed">
              <strong>Firebase ainda não conectado:</strong> configure as variáveis{' '}
              <code>VITE_FIREBASE_*</code> no arquivo <code>.env</code> ou no Cloudflare Pages para
              ativar o login real com Gmail. Enquanto isso, utilize o ambiente de demonstração abaixo.
            </div>
          )}

          {/* Ambiente separado de demonstração (TESTE) */}
          <div className="pt-4 border-t border-[#EFE9E1] space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8D6E63]">
              <PlayCircle className="w-4 h-4" />
              Modo Demonstração (Dados TESTE)
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onEntrarModoDemo('ADMIN')}
                className="text-left p-2.5 rounded-lg border border-[#E5DDD5] hover:border-[#4E342E] hover:bg-[#FAF7F4] transition"
              >
                <div className="text-xs font-bold text-[#3E2723]">Administrador</div>
                <div className="text-[11px] text-[#795548]">Acesso total + Acessos</div>
              </button>
              <button
                type="button"
                onClick={() => onEntrarModoDemo('OPERACIONAL')}
                className="text-left p-2.5 rounded-lg border border-[#E5DDD5] hover:border-[#4E342E] hover:bg-[#FAF7F4] transition"
              >
                <div className="text-xs font-bold text-[#3E2723]">Operacional (1 e 2)</div>
                <div className="text-[11px] text-[#795548]">Produção e Entregas</div>
              </button>
              <button
                type="button"
                onClick={() => onEntrarModoDemo('ANALISE_TECNICA')}
                className="text-left p-2.5 rounded-lg border border-[#E5DDD5] hover:border-[#4E342E] hover:bg-[#FAF7F4] transition"
              >
                <div className="text-xs font-bold text-[#3E2723]">Análise Técnica (3)</div>
                <div className="text-[11px] text-[#795548]">Aprovar e Liberar</div>
              </button>
              <button
                type="button"
                onClick={() => onEntrarModoDemo('COMERCIAL')}
                className="text-left p-2.5 rounded-lg border border-[#E5DDD5] hover:border-[#4E342E] hover:bg-[#FAF7F4] transition"
              >
                <div className="text-xs font-bold text-[#3E2723]">Comercial (4 e 5)</div>
                <div className="text-[11px] text-[#795548]">Vendas e Novo Pedido</div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}