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
