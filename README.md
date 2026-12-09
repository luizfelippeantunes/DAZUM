# DAZUM

Sua pelada organizada: lista de presença, sorteio equilibrado de times, placar ao vivo (modo tablet), estatísticas e rankings, e controle financeiro de mensalistas, avulsos e campo.

App web instalável (PWA). Funciona sem internet depois de aberto uma vez.

## Arquivos

| Arquivo | Para que serve |
|---|---|
| `index.html` | O app inteiro (HTML, CSS e JavaScript) |
| `manifest.json` | Nome, cores e ícones usados na instalação |
| `sw.js` | Service worker: guarda o app no aparelho para abrir offline |
| `icons/` | Ícones do app (normal e "maskable" para Android) |

## Publicar uma nova versão

1. Substitua os arquivos alterados no repositório.
2. Em `sw.js`, aumente a versão (`dazum-v1` → `dazum-v2`) para os celulares baixarem a atualização.
3. O GitHub Pages publica sozinho em cerca de 1 minuto.

## Dados

Por enquanto os dados ficam no aparelho (localStorage). Use **Backup dos dados → Exportar backup (.json)** com frequência. Próxima etapa: sincronização na nuvem com Supabase.
