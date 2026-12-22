# Ideias do Chef

Seu assistente de IA na cozinha.

Projeto pessoal iniciado no [Google AI Studio](https://aistudio.google.com/apps).

## Situação atual

O código do aplicativo ainda não está neste repositório: ele continua no
Google AI Studio. Por enquanto, este README é o único arquivo aqui.

Próximos passos:

- [ ] Enviar o código do AI Studio para este repositório
- [ ] Revisar e organizar o código
- [ ] Revisar o design da interface
- [ ] Completar este README com funcionalidades, tecnologias e instruções de uso

## Chave de API

Este repositório é público. Se o aplicativo usar uma chave de API, como a do
Gemini:

- guarde a chave em um arquivo `.env.local`, listado no `.gitignore`;
- nunca escreva a chave no código nem a envie em um commit;
- antes de publicar o aplicativo, confira se a chave não vai junto no código
  que o navegador baixa. O caminho seguro é fazer as chamadas à IA por um
  servidor.

Se uma chave for enviada por engano, revogue-a e gere outra. Apagar o arquivo
não basta, porque ela continua no histórico do Git.
