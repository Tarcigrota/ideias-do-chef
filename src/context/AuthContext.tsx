import type { User } from '@supabase/supabase-js';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { translateAuthError } from '../utils/authErrors';

/** Devolve a mensagem de erro, ou null quando deu certo. */
type AuthAction = Promise<string | null>;

async function attempt(action: () => Promise<{ error: Error | null }>): AuthAction {
  try {
    const { error } = await action();
    return error && translateAuthError(error);
  } catch (error) {
    return translateAuthError(error);
  }
}

const isRecoveryLink = () => window.location.hash.includes('type=recovery');

function useAuthState() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(supabase !== null);
  const [isRecoveringPassword, setIsRecoveringPassword] = useState(isRecoveryLink);

  useEffect(() => {
    if (!supabase) return;
    // Avisa também a sessão inicial, logo ao se inscrever.
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      setIsLoading(false);
      if (event === 'PASSWORD_RECOVERY') setIsRecoveringPassword(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const auth = () => {
    if (!supabase) throw new Error('Supabase não configurado.');
    return supabase.auth;
  };

  return {
    user,
    userName: user?.user_metadata?.full_name || user?.user_metadata?.name || user?.email?.split('@')[0] || '',
    isLoading,
    isRecoveringPassword,

    signIn: (email: string, password: string) =>
      attempt(() => auth().signInWithPassword({ email, password })),

    signUp: async (name: string, email: string, password: string) => {
      let needsConfirmation = false;
      const error = await attempt(async () => {
        const result = await auth().signUp({ email, password, options: { data: { full_name: name } } });
        needsConfirmation = !result.error && !result.data.session;
        // Com confirmação ativa, o Supabase não acusa e-mail repetido: só devolve um usuário sem identidades.
        if (result.data.user?.identities?.length === 0) return { error: new Error('already registered') };
        return result;
      });
      return { error, needsConfirmation };
    },

    signInWithGoogle: () =>
      attempt(() =>
        auth().signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin } }),
      ),

    sendPasswordReset: (email: string) =>
      attempt(() => auth().resetPasswordForEmail(email, { redirectTo: window.location.origin })),

    updatePassword: async (password: string) => {
      const error = await attempt(() => auth().updateUser({ password }));
      if (!error) setIsRecoveringPassword(false);
      return error;
    },

    /** O link de recuperação já deixa a pessoa logada; desistir precisa encerrar essa sessão. */
    cancelPasswordRecovery: async () => {
      await attempt(() => auth().signOut());
      setIsRecoveringPassword(false);
    },

    signOut: () => attempt(() => auth().signOut()),
  };
}

const AuthContext = createContext<ReturnType<typeof useAuthState> | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  return <AuthContext.Provider value={useAuthState()}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth precisa estar dentro de AuthProvider.');
  return context;
}
