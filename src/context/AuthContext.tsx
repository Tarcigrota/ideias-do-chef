import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { appStorage } from '../services/storage';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  userName: string;
  userEmail: string;
  isLoadingAuth: boolean;
  isSupabaseConfigured: boolean;
  isPasswordRecoveryMode: boolean;
  showMigrationPrompt: boolean;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signUp: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signInWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<{ success: boolean; error?: string }>;
  updatePassword: (password: string) => Promise<{ success: boolean; error?: string }>;
  cancelPasswordRecovery: () => void;
  confirmMigration: () => Promise<void>;
  dismissMigration: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function translateAuthError(error: any): string {
  if (!error) return 'Ocorreu um erro. Tente novamente.';
  const message = (error.message || '').toLowerCase();

  if (
    message.includes('invalid login credentials') ||
    message.includes('invalid_grant') ||
    message.includes('invalid credentials')
  ) {
    return 'E-mail ou senha incorretos.';
  }
  if (
    message.includes('user already registered') ||
    message.includes('already exists') ||
    message.includes('email address is already in use')
  ) {
    return 'Este e-mail já está cadastrado. Tente entrar ou use outro e-mail.';
  }
  if (message.includes('password should be at least')) {
    return 'A senha deve ter pelo menos 6 caracteres.';
  }
  if (
    message.includes('rate limit') ||
    message.includes('too many requests') ||
    message.includes('over_email_send_rate_limit')
  ) {
    return 'Muitas tentativas em pouco tempo. Aguarde um instante e tente novamente.';
  }
  if (message.includes('network') || message.includes('failed to fetch')) {
    return 'Não conseguimos conectar agora. Tente novamente.';
  }
  if (message.includes('email not confirmed')) {
    return 'Por favor, confirme seu e-mail antes de entrar.';
  }
  if (
    message.includes('unsupported provider') ||
    message.includes('provider is not enabled') ||
    message.includes('google provider is not enabled')
  ) {
    return 'O provedor Google ainda não foi ativado no painel do Supabase (Authentication > Providers > Google).';
  }
  return error.message || 'Não conseguimos processar sua solicitação no momento.';
}

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState<boolean>(true);
  const [isPasswordRecoveryMode, setIsPasswordRecoveryMode] = useState<boolean>(false);
  const [showMigrationPrompt, setShowMigrationPrompt] = useState<boolean>(false);

  // Check initial session & subscribe to auth changes
  useEffect(() => {
    if (!supabase || !isSupabaseConfigured) {
      setIsLoadingAuth(false);
      return;
    }

    // Check for password recovery hash / URL params
    const hash = window.location.hash || '';
    if (hash.includes('type=recovery') || hash.includes('access_token')) {
      setIsPasswordRecoveryMode(true);
    }

    // 1. Get initial session
    supabase.auth.getSession().then(({ data: { session: initialSession }, error }) => {
      if (error) {
        console.warn('Error fetching Supabase session:', error.message);
      }
      setSession(initialSession);
      setUser(initialSession?.user ?? null);
      setIsLoadingAuth(false);

      if (initialSession?.user) {
        checkLocalStorageMigration(initialSession.user.id);
      }
    });

    // 2. Listen for auth state changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, currentSession) => {
      setSession(currentSession);
      setUser(currentSession?.user ?? null);
      setIsLoadingAuth(false);

      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecoveryMode(true);
      }

      if (event === 'SIGNED_IN' && currentSession?.user) {
        checkLocalStorageMigration(currentSession.user.id);
      }

      if (event === 'SIGNED_OUT') {
        setShowMigrationPrompt(false);
        setIsPasswordRecoveryMode(false);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Check if there are local data from before login that should prompt migration
  const checkLocalStorageMigration = (userId: string) => {
    try {
      const alreadyResolved = localStorage.getItem(`ideias_chef_migration_resolved_${userId}`);
      if (alreadyResolved) return;

      const localData = appStorage.load();
      const hasRecipes = Boolean(localData?.recipes && localData.recipes.length > 0);
      const hasFavorites = Boolean(localData?.favorites && localData.favorites.length > 0);
      const hasMealPlan = Boolean(localData?.mealPlan && Object.values(localData.mealPlan).some(Boolean));
      const hasIngredients = Boolean(localData?.ingredients && localData.ingredients.trim().length > 0);

      if (hasRecipes || hasFavorites || hasMealPlan || hasIngredients) {
        setShowMigrationPrompt(true);
      }
    } catch (e) {
      console.warn('Could not check local data for migration:', e);
    }
  };

  const confirmMigration = async () => {
    if (!user) return;
    try {
      await appStorage.migrateLocalToSupabase(user.id);
      localStorage.setItem(`ideias_chef_migration_resolved_${user.id}`, 'migrated');
      setShowMigrationPrompt(false);
    } catch (err) {
      console.error('Migration error:', err);
    }
  };

  const dismissMigration = () => {
    if (user) {
      localStorage.setItem(`ideias_chef_migration_resolved_${user.id}`, 'dismissed');
    }
    setShowMigrationPrompt(false);
  };

  // Sign In with email and password
  const signIn = async (
    email: string,
    password: string
  ): Promise<{ success: boolean; error?: string }> => {
    if (!supabase) {
      return {
        success: false,
        error: 'Supabase não está configurado. Verifique as variáveis de ambiente.',
      };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        return { success: false, error: translateAuthError(error) };
      }

      setUser(data.user);
      setSession(data.session);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: translateAuthError(err) };
    }
  };

  // Sign Up with name, email and password
  const signUp = async (
    name: string,
    email: string,
    password: string
  ): Promise<{ success: boolean; error?: string }> => {
    if (!supabase) {
      return {
        success: false,
        error: 'Supabase não está configurado. Verifique as variáveis de ambiente.',
      };
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: name.trim(),
          },
        },
      });

      if (error) {
        return { success: false, error: translateAuthError(error) };
      }

      if (data.user) {
        setUser(data.user);
        setSession(data.session);
      }

      return { success: true };
    } catch (err: any) {
      return { success: false, error: translateAuthError(err) };
    }
  };

  // Sign in / Sign up with Google OAuth
  const signInWithGoogle = async (): Promise<{ success: boolean; error?: string }> => {
    if (!supabase || !isSupabaseConfigured) {
      return {
        success: false,
        error: 'Supabase não está configurado. Verifique as variáveis de ambiente.',
      };
    }

    try {
      const redirectUrl = window.location.origin;
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: redirectUrl,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        },
      });

      if (error) {
        return { success: false, error: translateAuthError(error) };
      }

      return { success: true };
    } catch (err: any) {
      return { success: false, error: translateAuthError(err) };
    }
  };

  // Sign Out
  const signOut = async (): Promise<void> => {
    if (!supabase) return;
    try {
      await supabase.auth.signOut();
      setUser(null);
      setSession(null);
      setShowMigrationPrompt(false);
      setIsPasswordRecoveryMode(false);
    } catch (err) {
      console.error('Error signing out:', err);
    }
  };

  // Password Recovery
  const sendPasswordReset = async (
    email: string
  ): Promise<{ success: boolean; error?: string }> => {
    if (!supabase) {
      return {
        success: false,
        error: 'Supabase não está configurado.',
      };
    }

    try {
      const redirectUrl = window.location.origin;
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: redirectUrl,
      });

      if (error) {
        return { success: false, error: translateAuthError(error) };
      }

      return { success: true };
    } catch (err: any) {
      return { success: false, error: translateAuthError(err) };
    }
  };

  const updatePassword = async (
    newPassword: string
  ): Promise<{ success: boolean; error?: string }> => {
    if (!supabase) {
      return { success: false, error: 'Supabase não está configurado.' };
    }

    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        return { success: false, error: translateAuthError(error) };
      }

      setIsPasswordRecoveryMode(false);
      // Clean recovery params from URL hash
      if (window.location.hash) {
        window.history.replaceState(null, '', window.location.pathname);
      }

      return { success: true };
    } catch (err: any) {
      return { success: false, error: translateAuthError(err) };
    }
  };

  const cancelPasswordRecovery = () => {
    setIsPasswordRecoveryMode(false);
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname);
    }
  };

  // Format display user name
  const userName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.user_metadata?.given_name ||
    (user?.email ? user.email.split('@')[0] : '') ||
    'Chef';

  const userEmail = user?.email || '';

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        userName,
        userEmail,
        isLoadingAuth,
        isSupabaseConfigured,
        isPasswordRecoveryMode,
        showMigrationPrompt,
        signIn,
        signUp,
        signInWithGoogle,
        signOut,
        sendPasswordReset,
        updatePassword,
        cancelPasswordRecovery,
        confirmMigration,
        dismissMigration,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
