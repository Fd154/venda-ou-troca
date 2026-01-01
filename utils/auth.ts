import { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabaseClient';

const AUTH_STORAGE_KEY = 'marketplace_auth_state';

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  loading: boolean;
}

// Verificar se há sessão salva (mantendo a compatibilidade, mas o Supabase gerencia isso)
export const getStoredAuth = (): boolean => {
  if (typeof window === 'undefined') return false;
  // O Supabase usa localStorage por padrão com chave sb-<project-ref>-auth-token
  // Mas vamos manter a lógica antiga se for necessário para compatibilidade imediata
  try {
    const stored = localStorage.getItem(AUTH_STORAGE_KEY);
    if (stored) {
      const { timestamp } = JSON.parse(stored);
      // Sessão válida por 7 dias
      const sevenDays = 7 * 24 * 60 * 60 * 1000;
      if (Date.now() - timestamp < sevenDays) {
        return true;
      }
    }
  } catch (e) {
    console.error('Erro ao ler autenticação:', e);
  }
  return false;
};

// Salvar estado de autenticação (opcional com Supabase, mantido para compatibilidade)
export const saveAuthState = (user: User | null) => {
  if (typeof window === 'undefined') return;
  try {
    if (user) {
      localStorage.setItem(
        AUTH_STORAGE_KEY,
        JSON.stringify({
          userId: user.id,
          email: user.email,
          timestamp: Date.now(),
        })
      );
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  } catch (e) {
    console.error('Erro ao salvar autenticação:', e);
  }
};

// Verificar autenticação atual
export const checkAuth = async (): Promise<User | null> => {
  if (typeof window === 'undefined') {
    return null;
  }

  const { data: { session } } = await supabase.auth.getSession();
  const user = session?.user ?? null;
  saveAuthState(user);
  return user;
};

// Logout
export const logout = async () => {
  try {
    await supabase.auth.signOut();
    saveAuthState(null);
  } catch (error) {
    console.error('Erro ao fazer logout:', error);
  }
};
