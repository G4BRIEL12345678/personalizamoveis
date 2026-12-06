import { PERMISSOES_ADMIN } from '../data/demoData';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { auth, db, googleProvider, isFirebaseConfigured, storage } from '../lib/firebase';
import {
  AnexoProduto,
  CategoriaCadastro,
  HistoricoMovimentacao,
  ItemCadastro,
  NotificacaoSistema,
  Pedido,
  UsuarioSistema,
} from '../types/personaliza';

export async function autenticarComGoogle(): Promise<string> {
  if (!isFirebaseConfigured || !auth || !googleProvider) {
    throw new Error('Firebase não configurado. Use o Modo Demonstração ou configure o .env.');
  }
  const cred = await signInWithPopup(auth, googleProvider);
  const email = cred.user.email?.toLowerCase();
  if (!email) throw new Error('Conta Google sem e-mail válido.');
  return email;
}

export async function autenticarComEmailSenha(email: string, senha: string): Promise<string> {
  if (!isFirebaseConfigured || !auth) {
    throw new Error('Firebase não configurado.');
  }
  const cred = await signInWithEmailAndPassword(auth, email.trim(), senha);
  const userEmail = cred.user.email?.toLowerCase();
  if (!userEmail) throw new Error('E-mail inválido.');
  return userEmail;
}

export async function encerrarSessaoFirebase(): Promise<void> {
  if (auth) {
    await signOut(auth);
  }
}

export async function buscarUsuarioAutorizado(email: string): Promise<UsuarioSistema | null> {
  if (!db) return null;
  const emailNormalizado = email.trim().toLowerCase();
  const snap = await getDoc(doc(db, 'usuarios', emailNormalizado));
  if (!snap.exists()) return null;
  const dados = snap.data() as UsuarioSistema;
  if (!dados.ativo) return null;
  return {
    ...dados,
    email: emailNormalizado,
    permissoes:
      dados.permissoes ||
      (dados.perfil === 'ADMIN' ? PERMISSOES_ADMIN : ({} as UsuarioSistema['permissoes'])),
  };
}

export function observarUsuarios(callback: (lista: UsuarioSistema[]) => void) {
  if (!db) return () => {};
  return onSnapshot(collection(db, 'usuarios'), (snap) => {
    const lista = snap.docs.map((d) => {
      const dados = d.data() as UsuarioSistema;
      return {
        ...dados,
        email: d.id,
        permissoes:
          dados.permissoes ||
          (dados.perfil === 'ADMIN' ? PERMISSOES_ADMIN : ({} as UsuarioSistema['permissoes'])),
      };
    });
    callback(lista);
  });
}

export async function salvarUsuarioAutorizado(usuario: UsuarioSistema): Promise<void> {
  if (!db) return;
  const chave = usuario.email.trim().toLowerCase();
  if (!chave) throw new Error('Informe um endereço Gmail válido.');
  await setDoc(
    doc(db, 'usuarios', chave),
    {
      ...usuario,
      email: chave,
      atualizadoEm: serverTimestamp(),
    },
    { merge: true }
  );
}

export function observarPedidos(callback: (lista: Pedido[]) => void) {
  if (!db) return () => {};
  const q = query(collection(db, 'pedidos'), orderBy('criadoEm', 'desc'));
  return onSnapshot(q, (snap) => {
    const lista = snap.docs.map((d) => ({
      ...(d.data() as Pedido),
      id: d.id,
    }));
    callback(lista);
  });
}

export async function salvarPedidoFirebase(pedido: Pedido): Promise<string> {
  if (!db) return pedido.id;
  if (pedido.id && !pedido.id.startsWith('temp-')) {
    await setDoc(
      doc(db, 'pedidos', pedido.id),
      { ...pedido, atualizadoEmServidor: serverTimestamp() },
      { merge: true }
    );
    return pedido.id;
  }
  const refDoc = await addDoc(collection(db, 'pedidos'), {
    ...pedido,
    criadoEmServidor: serverTimestamp(),
    atualizadoEmServidor: serverTimestamp(),
  });
  return refDoc.id;
}

export async function registrarMovimentacaoFirebase(
  mov: Omit<HistoricoMovimentacao, 'id'>
): Promise<void> {
  if (!db) return;
  await addDoc(collection(db, 'movimentacoes'), {
    ...mov,
    registradoEmServidor: serverTimestamp(),
  });
}

export function observarMovimentacoes(callback: (lista: HistoricoMovimentacao[]) => void) {
  if (!db) return () => {};
  const q = query(collection(db, 'movimentacoes'), orderBy('dataHora', 'desc'));
  return onSnapshot(q, (snap) => {
    const lista = snap.docs.map((d) => ({
      ...(d.data() as HistoricoMovimentacao),
      id: d.id,
    }));
    callback(lista);
  });
}

export async function salvarCadastroAuxiliar(
  categoria: CategoriaCadastro,
  itens: ItemCadastro[]
): Promise<void> {
  if (!db) return;
  await setDoc(doc(db, 'cadastros', categoria), {
    itens,
    atualizadoEm: serverTimestamp(),
  });
}

export function observarCadastrosAuxiliares(
  callback: (mapa: Partial<Record<CategoriaCadastro, ItemCadastro[]>>) => void
) {
  if (!db) return () => {};
  return onSnapshot(collection(db, 'cadastros'), (snap) => {
    const resultado: Partial<Record<CategoriaCadastro, ItemCadastro[]>> = {};
    snap.docs.forEach((d) => {
      const data = d.data() as { itens?: ItemCadastro[] };
      if (data.itens) {
        resultado[d.id as CategoriaCadastro] = data.itens;
      }
    });
    callback(resultado);
  });
}

export async function criarNotificacaoFirebase(
  notif: Omit<NotificacaoSistema, 'id'>
): Promise<void> {
  if (!db) return;
  await addDoc(collection(db, 'notificacoes'), {
    ...notif,
    criadoEmServidor: serverTimestamp(),
  });
}

export async function marcarNotificacaoLidaFirebase(id: string): Promise<void> {
  if (!db) return;
  await updateDoc(doc(db, 'notificacoes', id), { lida: true });
}

export async function enviarAnexoProduto(
  pedidoId: string,
  arquivo: File
): Promise<AnexoProduto> {
  if (!storage) {
    return {
      nome: arquivo.name,
      url: URL.createObjectURL(arquivo),
      tipo: arquivo.type,
      tamanho: arquivo.size,
    };
  }
  const caminho = `pedidos/${pedidoId}/${Date.now()}_${arquivo.name}`;
  const storageRef = ref(storage, caminho);
  await uploadBytes(storageRef, arquivo);
  const url = await getDownloadURL(storageRef);
  return {
    nome: arquivo.name,
    url,
    tipo: arquivo.type,
    tamanho: arquivo.size,
  };
}
