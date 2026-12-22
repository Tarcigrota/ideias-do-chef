const MESSAGES: [pattern: RegExp, message: string][] = [
  [/invalid login credentials|invalid_grant|invalid credentials/, 'E-mail ou senha incorretos.'],
  [
    /already registered|already exists|already in use/,
    'Este e-mail já tem conta. Entre com ele ou use outro.',
  ],
  [/password should be at least/, 'A senha precisa ter pelo menos 6 caracteres.'],
  [/rate limit|too many requests|rate_limit/, 'Muitas tentativas seguidas. Espere um pouco e tente de novo.'],
  [/network|failed to fetch/, 'Não conseguimos conectar. Confira sua internet e tente de novo.'],
  [/email not confirmed/, 'Confirme seu e-mail pelo link que enviamos e depois entre.'],
  [
    /provider is not enabled|unsupported provider/,
    'O login com Google ainda não foi ativado. Entre com seu e-mail.',
  ],
];

export function translateAuthError(error: unknown): string {
  const message = error instanceof Error ? error.message.toLowerCase() : '';
  const known = MESSAGES.find(([pattern]) => pattern.test(message));
  return known?.[1] ?? 'Não deu certo agora. Tente de novo em instantes.';
}
