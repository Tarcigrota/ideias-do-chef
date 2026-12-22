import { useState, type FormEvent, type ReactNode } from 'react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { Fridge } from '../Fridge';
import { Button } from '../ui/Button';
import { Field } from '../ui/Field';
import { GoogleIcon } from './GoogleIcon';

const MIN_PASSWORD_LENGTH = 6;

type Mode = 'login' | 'signup' | 'forgot' | 'recovery';

const COPY: Record<Mode, { title: string; submit: string; busy: string }> = {
  login: { title: 'Entre na sua cozinha', submit: 'Entrar', busy: 'Entrando' },
  signup: { title: 'Crie sua conta', submit: 'Criar conta', busy: 'Criando conta' },
  forgot: { title: 'Recupere sua senha', submit: 'Enviar link', busy: 'Enviando' },
  recovery: { title: 'Escolha uma nova senha', submit: 'Salvar senha', busy: 'Salvando' },
};

function Notice({ isError, children }: { isError: boolean; children: ReactNode }) {
  return (
    <p
      role={isError ? 'alert' : 'status'}
      className={`rounded-lg p-3 font-medium ${isError ? 'bg-tomate/10 text-tomate-escuro' : 'bg-couve/10 text-couve'}`}
    >
      {children}
    </p>
  );
}

export function AuthScreen() {
  const auth = useAuth();
  const [chosenMode, setMode] = useState<Exclude<Mode, 'recovery'>>('login');
  const [fields, setFields] = useState({ name: '', email: '', password: '', confirmation: '' });
  const [isBusy, setIsBusy] = useState(false);
  const [notice, setNotice] = useState<{ text: string; isError: boolean } | null>(null);

  const mode: Mode = auth.isRecoveringPassword ? 'recovery' : chosenMode;
  const isNewPassword = mode === 'signup' || mode === 'recovery';

  const bind = (name: keyof typeof fields) => ({
    value: fields[name],
    onChange: (event: { target: { value: string } }) => setFields({ ...fields, [name]: event.target.value }),
    required: true,
  });

  function changeMode(next: typeof chosenMode) {
    setMode(next);
    setNotice(null);
  }

  async function submit(): Promise<{ error: string | null; success?: string }> {
    const email = fields.email.trim();
    const { password } = fields;

    if (isNewPassword && password !== fields.confirmation) return { error: 'As senhas não são iguais.' };

    switch (mode) {
      case 'login':
        return { error: await auth.signIn(email, password) };
      case 'signup': {
        const { error, needsConfirmation } = await auth.signUp(fields.name.trim(), email, password);
        return {
          error,
          success: needsConfirmation
            ? `Enviamos um link para ${email}. Abra para confirmar a conta.`
            : undefined,
        };
      }
      case 'forgot':
        return {
          error: await auth.sendPasswordReset(email),
          success: `Se ${email} tiver conta, o link para trocar a senha chega em instantes.`,
        };
      case 'recovery':
        return { error: await auth.updatePassword(password) };
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setIsBusy(true);
    setNotice(null);
    const { error, success } = await submit();
    setIsBusy(false);
    if (error) setNotice({ text: error, isError: true });
    else if (success) setNotice({ text: success, isError: false });
  }

  async function handleGoogle() {
    const error = await auth.signInWithGoogle();
    if (error) setNotice({ text: error, isError: true });
  }

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="hidden content-center justify-items-center gap-10 bg-petroleo p-12 text-white lg:grid">
        <p className="max-w-md font-display text-5xl leading-tight font-extrabold text-balance">
          Você diz o que tem. O Chef mostra o que dá para fazer.
        </p>
        <div aria-hidden className="w-full max-w-md text-petroleo">
          <Fridge
            ingredients={['Ovos', 'Tomate', 'Queijo', 'Arroz de ontem', 'Cheiro-verde', 'Meia cebola']}
          />
        </div>
      </div>

      <main className="mx-auto w-full max-w-md content-center px-5 py-12">
        <p className="font-display text-2xl font-extrabold">Ideias do Chef</p>
        <h1 className="mt-8 mb-6 text-4xl">{COPY[mode].title}</h1>

        {!supabase && (
          <div className="mb-6">
            <Notice isError>
              O login ainda não foi configurado: faltam VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no arquivo
              .env.
            </Notice>
          </div>
        )}

        {(mode === 'login' || mode === 'signup') && (
          <>
            <Button variant="secondary" className="h-12 w-full" onClick={handleGoogle} disabled={isBusy}>
              <GoogleIcon />
              Continuar com Google
            </Button>
            <p className="my-5 text-center text-fumaca">ou use seu e-mail</p>
          </>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && <Field label="Nome" autoComplete="name" {...bind('name')} />}
          {mode !== 'recovery' && (
            <Field label="E-mail" type="email" autoComplete="email" {...bind('email')} />
          )}
          {mode !== 'forgot' && (
            <Field
              label={mode === 'recovery' ? 'Nova senha' : 'Senha'}
              type="password"
              autoComplete={isNewPassword ? 'new-password' : 'current-password'}
              minLength={isNewPassword ? MIN_PASSWORD_LENGTH : undefined}
              placeholder={isNewPassword ? `Pelo menos ${MIN_PASSWORD_LENGTH} caracteres` : undefined}
              aside={
                mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => changeMode('forgot')}
                    className="text-fumaca hover:underline"
                  >
                    Esqueci a senha
                  </button>
                )
              }
              {...bind('password')}
            />
          )}
          {isNewPassword && (
            <Field
              label="Repita a senha"
              type="password"
              autoComplete="new-password"
              {...bind('confirmation')}
            />
          )}

          {notice && <Notice isError={notice.isError}>{notice.text}</Notice>}

          <Button type="submit" className="h-12 w-full" disabled={isBusy}>
            {isBusy ? COPY[mode].busy : COPY[mode].submit}
          </Button>
        </form>

        <p className="mt-6 text-center text-fumaca">
          {mode === 'login' && (
            <>
              Ainda não tem conta?
              <Button variant="quiet" className="px-2" onClick={() => changeMode('signup')}>
                Criar conta
              </Button>
            </>
          )}
          {(mode === 'signup' || mode === 'forgot') && (
            <>
              Já tem conta?
              <Button variant="quiet" className="px-2" onClick={() => changeMode('login')}>
                Entrar
              </Button>
            </>
          )}
          {mode === 'recovery' && (
            <Button variant="quiet" onClick={auth.cancelPasswordRecovery}>
              Desistir e voltar ao login
            </Button>
          )}
        </p>
      </main>
    </div>
  );
}
