# DAZUM APP

Dá um banho na organização da pelada: lista de presença, sorteio de times, placar ao vivo, estatísticas e rankings, avaliações, destaques da rodada, churrasco e financeiro.

App web instalável (PWA), publicado em https://luizfelippeantunes.github.io/DAZUM/ com dados no Supabase.

## Arquivos

| Onde | O que é |
|---|---|
| `index.html` | Estrutura, estilos e tela inicial do app |
| `nuvem.js` | O app (telas, regras e conexão com o Supabase) |
| `sw.js` | Service worker: guarda o app no aparelho e mostra as notificações |
| `manifest.json` | Nome, cores e ícones da instalação (fica na raiz para não mudar a identidade do app instalado) |
| `RELEASE-NOTES.md` | Funções do app e histórico de versões |
| `icones/` | Favicons, ícones do app (normal e "maskable") e ícone das notificações |
| `docs/` | Termos de Uso, Política de Privacidade e este README |

## Publicar uma nova versão

1. Rode no Supabase o SQL da versão, quando houver (`dazum-X.Y.Z.sql`).
2. Substitua na raiz os arquivos alterados (normalmente `nuvem.js`, `sw.js` e `RELEASE-NOTES.md`; às vezes `index.html`).
3. Confira a versão no rodapé do app. O GitHub Pages publica em cerca de 1 minuto.
