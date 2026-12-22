import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { ChefHat, Mail, Lock, User as UserIcon, ArrowRight, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react';

const GoogleIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
    />
  </svg>
);

export const AuthScreen: React.FC = () => {
  const {
    signIn,
    signUp,
    signInWithGoogle,
    sendPasswordReset,
    updatePassword,
    isPasswordRecoveryMode,
    cancelPasswordRecovery,
    isSupabaseConfigured,
  } = useAuth();

  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>(
    isPasswordRecoveryMode ? 'login' : 'login'
  );

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const resetFormState = () => {
    setErrorMessage(null);
    setSuccessMessage(null);
  };

  // GOOGLE OAUTH HANDLER
  const handleGoogleSignIn = async () => {
    resetFormState();
    setIsGoogleLoading(true);
    const result = await signInWithGoogle();
    if (!result.success) {
      setIsGoogleLoading(false);
      setErrorMessage(result.error || 'Não foi possível iniciar a autenticação com o Google.');
    }
  };

  // 1. LOGIN HANDLER
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    resetFormState();

    if (!email.trim() || !password) {
      setErrorMessage('Por favor, preencha seu e-mail e sua senha.');
      return;
    }

    setIsLoading(true);
    const result = await signIn(email, password);
    setIsLoading(false);

    if (!result.success) {
      setErrorMessage(result.error || 'E-mail ou senha incorretos.');
    }
  };

  // 2. SIGNUP HANDLER
  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    resetFormState();

    if (!name.trim()) {
      setErrorMessage('Por favor, informe seu nome.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMessage('Por favor, informe um e-mail válido.');
      return;
    }
    if (password.length < 6) {
      setErrorMessage('A senha deve ter pelo menos 6 caracteres.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('As senhas não são iguais.');
      return;
    }

    setIsLoading(true);
    const result = await signUp(name, email, password);
    setIsLoading(false);

    if (!result.success) {
      setErrorMessage(
        result.error || 'Não foi possível criar sua conta no momento.'
      );
    }
  };

  // 3. FORGOT PASSWORD HANDLER
  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    resetFormState();

    if (!email.trim() || !email.includes('@')) {
      setErrorMessage('Por favor, informe seu e-mail cadastrado.');
      return;
    }

    setIsLoading(true);
    const result = await sendPasswordReset(email);
    setIsLoading(false);

    if (result.success) {
      setSuccessMessage(
        'Enviamos um e-mail com o link de recuperação. Verifique sua caixa de entrada para criar sua nova senha.'
      );
    } else {
      setErrorMessage(result.error || 'Não conseguimos enviar o link. Verifique o e-mail informado.');
    }
  };

  // 4. UPDATE PASSWORD HANDLER (FROM RECOVERY LINK)
  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    resetFormState();

    if (newPassword.length < 6) {
      setErrorMessage('A nova senha deve ter pelo menos 6 caracteres.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setErrorMessage('As senhas não são iguais.');
      return;
    }

    setIsLoading(true);
    const result = await updatePassword(newPassword);
    setIsLoading(false);

    if (!result.success) {
      setErrorMessage(result.error || 'Não foi possível redefinir sua senha.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 bg-[#faf7f2] text-stone-900">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {/* Brand Icon Header */}
        <div className="flex justify-center mb-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-800 text-white flex items-center justify-center shadow-lg shadow-amber-900/15">
            <ChefHat className="w-8 h-8 stroke-[1.8]" />
          </div>
        </div>

        {/* Configuration Notice if Supabase keys missing */}
        {!isSupabaseConfigured && (
          <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950 text-left">
            <div className="flex items-center gap-1.5 font-bold mb-1">
              <AlertCircle className="w-4 h-4 text-amber-800" />
              <span>Configuração do Supabase necessária</span>
            </div>
            <p className="leading-relaxed">
              Para ativar o login e persistência no banco de dados, adicione as variáveis{' '}
              <code className="bg-amber-100 px-1 py-0.5 rounded font-mono">VITE_SUPABASE_URL</code> e{' '}
              <code className="bg-amber-100 px-1 py-0.5 rounded font-mono">VITE_SUPABASE_ANON_KEY</code>{' '}
              no painel de configurações ou no arquivo <code className="font-mono">.env</code>.
            </p>
          </div>
        )}

        {/* Mode Titles */}
        {isPasswordRecoveryMode ? (
          <div className="text-center">
            <h1 className="font-serif text-3xl font-bold tracking-tight text-stone-900">
              Definir nova senha
            </h1>
            <p className="mt-2 text-sm text-stone-600">
              Digite e confirme sua nova senha para acessar sua conta.
            </p>
          </div>
        ) : mode === 'login' ? (
          <div className="text-center">
            <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-stone-900">
              Bem-vindo ao Ideias do Chef
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-stone-600">
              Entre para guardar suas receitas e montar seu cardápio.
            </p>
          </div>
        ) : mode === 'signup' ? (
          <div className="text-center">
            <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-stone-900">
              Criar sua conta
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-stone-600">
              Cadastre-se para salvar seus favoritos, cardápio e lista de compras.
            </p>
          </div>
        ) : (
          <div className="text-center">
            <h1 className="font-serif text-3xl font-bold tracking-tight text-stone-900">
              Recuperar senha
            </h1>
            <p className="mt-2 text-sm text-stone-600">
              Informe seu e-mail para receber as instruções de recuperação.
            </p>
          </div>
        )}
      </div>

      {/* Main Form Box */}
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 sm:px-10 rounded-3xl border border-stone-200/90 shadow-xl shadow-stone-200/50">
          {/* Feedback Messages */}
          {errorMessage && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-800 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-2.5 text-xs text-emerald-800 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* VIEW: PASSWORD RECOVERY MODE */}
          {isPasswordRecoveryMode ? (
            <form onSubmit={handleUpdatePassword} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
                  Nova senha
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Mínimo de 6 caracteres"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-700 focus:border-amber-700"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
                  Confirmar nova senha
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type="password"
                    required
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder="Repita a nova senha"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-700 focus:border-amber-700"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-2 py-3 px-4 rounded-xl bg-amber-800 hover:bg-amber-900 active:scale-[0.99] text-white text-sm font-semibold transition-all shadow-md shadow-amber-900/15 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Salvando...' : 'Salvar nova senha'}
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={cancelPasswordRecovery}
                  className="text-xs text-stone-500 hover:text-stone-800 cursor-pointer"
                >
                  Voltar ao login
                </button>
              </div>
            </form>
          ) : mode === 'login' ? (
            /* VIEW: LOGIN */
            <div>
              {/* Google OAuth Button */}
              <button
                type="button"
                disabled={isGoogleLoading || isLoading}
                onClick={handleGoogleSignIn}
                className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 active:scale-[0.99] text-stone-700 text-sm font-semibold transition-all shadow-2xs hover:shadow-xs cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
              >
                <GoogleIcon className="w-4 h-4 shrink-0" />
                <span>{isGoogleLoading ? 'Conectando ao Google...' : 'Continuar com Google'}</span>
              </button>

              {/* Divider */}
              <div className="relative my-5">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-stone-200" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-white px-3 text-stone-400 font-medium">
                    ou entre com e-mail
                  </span>
                </div>
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
                    E-mail
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="seu@email.com"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-700 focus:border-amber-700 bg-white"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700">
                      Senha
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        resetFormState();
                        setMode('forgot');
                      }}
                      className="text-xs text-amber-900 hover:text-amber-950 font-medium cursor-pointer"
                    >
                      Esqueci minha senha
                    </button>
                  </div>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Sua senha"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-700 focus:border-amber-700 bg-white"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading || isGoogleLoading}
                  className="w-full mt-2 py-3.5 px-4 rounded-xl bg-amber-800 hover:bg-amber-900 active:scale-[0.99] text-white text-sm font-semibold transition-all shadow-md shadow-amber-900/15 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <span>{isLoading ? 'Entrando...' : 'Entrar'}</span>
                  {!isLoading && <ArrowRight className="w-4 h-4" />}
                </button>

                <div className="pt-4 text-center border-t border-stone-100">
                  <span className="text-xs text-stone-500 mr-1.5">Ainda não tem conta?</span>
                  <button
                    type="button"
                    onClick={() => {
                      resetFormState();
                      setMode('signup');
                    }}
                    className="text-xs font-semibold text-amber-900 hover:text-amber-950 cursor-pointer underline underline-offset-2"
                  >
                    Ainda não tenho conta
                  </button>
                </div>
              </form>
            </div>
          ) : mode === 'signup' ? (
            /* VIEW: CADASTRO */
            <div>
              {/* Google OAuth Button */}
              <button
                type="button"
                disabled={isGoogleLoading || isLoading}
                onClick={handleGoogleSignIn}
                className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 active:scale-[0.99] text-stone-700 text-sm font-semibold transition-all shadow-2xs hover:shadow-xs cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
              >
                <GoogleIcon className="w-4 h-4 shrink-0" />
                <span>{isGoogleLoading ? 'Conectando ao Google...' : 'Continuar com Google'}</span>
              </button>

              {/* Divider */}
              <div className="relative my-5">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-stone-200" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-white px-3 text-stone-400 font-medium">
                    ou entre com e-mail
                  </span>
                </div>
              </div>

              <form onSubmit={handleSignup} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
                    Nome
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                      <UserIcon className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Como prefere ser chamado?"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-700 focus:border-amber-700 bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
                    E-mail
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="seu@email.com"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-700 focus:border-amber-700 bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
                    Senha
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Mínimo de 6 caracteres"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-700 focus:border-amber-700 bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
                    Confirmar senha
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Digite a senha novamente"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-700 focus:border-amber-700 bg-white"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading || isGoogleLoading}
                  className="w-full mt-2 py-3.5 px-4 rounded-xl bg-amber-800 hover:bg-amber-900 active:scale-[0.99] text-white text-sm font-semibold transition-all shadow-md shadow-amber-900/15 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <span>{isLoading ? 'Criando sua conta...' : 'Criar minha conta'}</span>
                  {!isLoading && <Sparkles className="w-4 h-4 text-amber-300" />}
                </button>

                <div className="pt-4 text-center border-t border-stone-100">
                  <span className="text-xs text-stone-500 mr-1.5">Já possui uma conta?</span>
                  <button
                    type="button"
                    onClick={() => {
                      resetFormState();
                      setMode('login');
                    }}
                    className="text-xs font-semibold text-amber-900 hover:text-amber-950 cursor-pointer underline underline-offset-2"
                  >
                    Entrar com e-mail
                  </button>
                </div>
              </form>
            </div>
          ) : (
            /* VIEW: ESQUECI MINHA SENHA */
            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
                  Seu e-mail cadastrado
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seu@email.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-700 focus:border-amber-700 bg-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-2 py-3 px-4 rounded-xl bg-amber-800 hover:bg-amber-900 active:scale-[0.99] text-white text-sm font-semibold transition-all shadow-md shadow-amber-900/15 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Enviando...' : 'Enviar instruções'}
              </button>

              <div className="pt-3 text-center">
                <button
                  type="button"
                  onClick={() => {
                    resetFormState();
                    setMode('login');
                  }}
                  className="text-xs font-semibold text-stone-600 hover:text-stone-900 cursor-pointer"
                >
                  Voltar para o login
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
