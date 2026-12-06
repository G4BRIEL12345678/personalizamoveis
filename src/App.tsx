import React, { useEffect, useState } from 'react';
import {
  ClipboardList,
  PlusCircle,
  BarChart3,
  TrendingUp,
  FolderKanban,
  Shield,
  FileSpreadsheet,
  Bell,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import {
  CategoriaCadastro,
  HistoricoMovimentacao,
  ItemCadastro,
  NotificacaoSistema,
  Pedido,
  PerfilUsuario,
  StatusPedido,
  UsuarioSistema,
} from './types/personaliza';
import {
  CADASTROS_INICIAIS,
  HISTORICO_DEMO_INICIAL,
  NOTIFICACOES_DEMO_INICIAIS,
  PEDIDOS_DEMO_TESTE,
  PERMISSOES_ADMIN,
  PERMISSOES_ANALISE,
  PERMISSOES_COMERCIAL,
  PERMISSOES_OPERACIONAL,
  SLOTS_INICIAIS_USUARIOS,
} from './data/demoData';
import { isFirebaseConfigured } from './lib/firebase';
import {
  autenticarComEmailSenha,
  autenticarComGoogle,
  buscarUsuarioAutorizado,
  criarNotificacaoFirebase,
  encerrarSessaoFirebase,
  observarCadastrosAuxiliares,
  observarMovimentacoes,
  observarPedidos,
  observarUsuarios,
  registrarMovimentacaoFirebase,
  salvarCadastroAuxiliar,
  salvarPedidoFirebase,
  salvarUsuarioAutorizado,
} from './services/personalizaService';
import { LoginScreen } from './components/LoginScreen';
import { PedidosList } from './components/PedidosList';
import { NovoPedidoForm } from './components/NovoPedidoForm';
import { PedidoDetalhes } from './components/PedidoDetalhes';
import { CadastrosPanel } from './components/CadastrosPanel';
import { GerenciarAcessos } from './components/GerenciarAcessos';
import { PainelOperacional } from './components/PainelOperacional';
import { PainelVendas } from './components/PainelVendas';
import { RelatoriosPanel } from './components/RelatoriosPanel';

type TelaAtiva =
  | 'pedidos'
  | 'novo-pedido'
  | 'detalhes'
  | 'operacional'
  | 'vendas'
  | 'cadastros'
  | 'relatorios'
  | 'acessos';

function garantirPermissoes(usuario: UsuarioSistema): UsuarioSistema {
  if (usuario.permissoes && typeof usuario.permissoes.pedidos === 'boolean') {
    return usuario;
  }
  const perfil = String(usuario.perfil || '').trim().toUpperCase();
  const padrao =
    perfil === 'ADMIN'
      ? PERMISSOES_ADMIN
      : perfil === 'OPERACIONAL'
      ? PERMISSOES_OPERACIONAL
      : perfil === 'ANALISE_TECNICA'
      ? PERMISSOES_ANALISE
      : PERMISSOES_COMERCIAL;

  return {
    ...usuario,
    permissoes: { ...padrao },
  };
}

export default function App() {
  const [usuarioAtual, setUsuarioAtual] = useState<UsuarioSistema | null>(null);
  const [modoDemo, setModoDemo] = useState(false);
  const [erroAuth, setErroAuth] = useState<string | null>(null);
  const [carregandoAuth, setCarregandoAuth] = useState(false);

  const [tela, setTela] = useState<TelaAtiva>('pedidos');
  const [menuAberto, setMenuAberto] = useState(false);
  const [mostrarNotificacoes, setMostrarNotificacoes] = useState(false);

  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [pedidoSelecionadoId, setPedidoSelecionadoId] = useState<string | null>(null);
  const [historico, setHistorico] = useState<HistoricoMovimentacao[]>([]);
  const [cadastros, setCadastros] =
    useState<Record<CategoriaCadastro, ItemCadastro[]>>(CADASTROS_INICIAIS);
  const [usuarios, setUsuarios] = useState<UsuarioSistema[]>(SLOTS_INICIAIS_USUARIOS);
  const [notificacoes, setNotificacoes] = useState<NotificacaoSistema[]>([]);

  // Sincronização em tempo real com Firebase quando conectado em produção
  useEffect(() => {
    if (!usuarioAtual || modoDemo || !isFirebaseConfigured) return;

    const unsubPedidos = observarPedidos(setPedidos);
    const unsubMov = observarMovimentacoes(setHistorico);
    const unsubCad = observarCadastrosAuxiliares((mapa) => {
      setCadastros((prev)
