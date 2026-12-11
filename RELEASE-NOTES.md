# DAZUM · Release notes

Documento oficial de funções e versões do app. **Atualizado a cada nova versão**: a parte 1 sempre descreve o app como ele está hoje, e a parte 2 ganha uma entrada nova no topo.
A versão instalada aparece no rodapé da tela inicial ("DAZUM · versão X").

**Versão atual: 2C.4 (10/12/2026)**

---

## 1. Funções do app

### Conta e perfil
- Entrada com Google ou com email e senha.
- Perfil com foto, nome, apelido, posição (GK, ZAG, MEI, ATA) e WhatsApp, que só os administradores e os tesoureiros dos seus grupos veem.
- Apelido diferente em cada grupo.
- Notificações no celular, com escolha dos tipos de aviso por função (administrador, tesoureiro e jogador).
- Excluir a conta a qualquer momento; as estatísticas ficam no grupo como "jogador sem conta".

### Grupos e papéis
- Entrada no grupo por link de convite, com aprovação de um administrador.
- Papéis: Jogador, Tesoureiro (quando o financeiro está ativado) e Administrador.
- Escudo, nome e tipo do grupo: Society, Campo ou Futsal (com desenho de quadra e o termo "quadra").
- Jogadores organizados em Mensalistas, Avulsos, Goleiros de aluguel e Inativos.
- Foto do jogador no grupo definida pelo administrador (ex.: com o uniforme do time), inclusive para quem ainda não tem conta; ela continua depois que o jogador cria a conta.

### Lista de presença
- Agenda do grupo com abertura e prazo da lista, vagas de linha e de goleiro.
- Mensalista em dia entra direto; avulso fica na espera até um administrador liberar a vaga.
- Lista de espera que anda sozinha para mensalistas, desistências (com aviso quando é depois do prazo) e faltas.
- Administrador adiciona um avulso direto na pelada (nome, posição e nota de 0,5 em 0,5), que já fica cadastrado no grupo.
- Peladas extras, edição e cancelamento com motivo.

### Sorteio e times
- Sorteio pelo administrador, equilibrando posições e notas e evitando repetir os mesmos times.
- Um goleiro por time: com 1 goleiro confirmado o sorteio pede outro; com 2, sorteia 2 times, ou 3 times com os goleiros fixos (um em cada lado, defendendo quem estiver jogando); com 3, sorteia 3 times.
- Times desenhados no campo ou na quadra, organizados por posição (goleiro, zagueiros, meio-campistas e atacantes), com fotos, selo da posição, número da troca e banco.
- Trocas de jogadores entre times; sem ordem de trocas, o administrador também escolhe quem começa no mesmo time.
- Imagem dos times e lista em texto para compartilhar no WhatsApp.

### Partida ao vivo
- Placar, gols, assistências e trocas, funcionando mesmo sem internet.
- Cronômetro com alarme de fim de tempo e aviso de quem sai e quem entra.
- Acompanhamento ao vivo por quem não está registrando.
- Rodízio com 3 times: quem ganha fica e o terceiro entra; cada partida acaba pelo tempo ou por número de gols, com regra de desempate e sorteio pelo app quando não há como desempatar. O app mostra o time na espera, avisa quem sai e já prepara a próxima partida.
- Correção de lances, partidas lançadas depois e amistosos que não contam no ranking.

### Ranking e estatísticas
- Pontos, artilharia, assistências, assiduidade e goleiros, por mês e por ano.
- Ranking fechado, com botão para revelar a todos.
- Histórico de partidas com filtro por mês e opção de esconder amistosos.

### Financeiro (opcional por grupo)
- Mensalidades, jogos avulsos, goleiro de aluguel e campo gerados sozinhos.
- "Já paguei" pelo PIX do grupo, com botão para copiar a chave e confirmação do tesoureiro.
- Caixa do grupo com entradas, despesas e extrato; os jogadores veem o saldo se o grupo permitir.
- Acompanhamento por mês e situação de cada jogador.
- Multas opcionais, por atraso e por desistência depois do prazo.
- Avisos de vencimento, de atraso e de pagamento confirmado.

---

## 2. Histórico de versões

### 2C.4 · 10/12/2026
**Novidades**
- Rodízio com 3 times: antes de começar, escolha a duração de cada partida, se também acaba com um número de gols, a regra de empate ("fica quem acabou de entrar" ou "fica quem marcou primeiro") e o primeiro jogo.
- No ao vivo, o time na espera aparece embaixo. Ao fim de cada partida, o app mostra o placar, quem sai e a próxima partida, que já fica pronta com o cronômetro zerado.
- Empate sem como desempatar (ex.: primeiro jogo 0 × 0): botão para o app sortear quem sai.
- 3 times com só 2 goleiros: os goleiros ficam fixos, um em cada lado, e defendem o time que estiver jogando ali.

**Melhorias**
- A nota do avulso adicionado direto na pelada vai de 0,5 em 0,5, igual à tela de Jogadores.

**Mudanças**
- Com 2 goleiros confirmados, o sorteio aceita 2 times (um goleiro em cada) ou 3 times (goleiros fixos).

### 2C.3 · 10/12/2026
**Novidades**
- Adicionar avulso direto na pelada, só com nome, posição e nota (padrão 3); ele entra confirmado e fica cadastrado como avulso.
- Administrador define a foto do jogador no grupo, inclusive para quem não tem conta; essa foto fica no lugar da foto do perfil.
- Selo com a posição (GK, ZAG, MEI, ATA) em cada jogador do campinho e da imagem compartilhada.

**Melhorias**
- Campinho organizado por posição: goleiro na área, depois zagueiros, meio-campistas e atacantes; quando uma linha enche, o excedente vai para a linha vizinha.
- Número da troca passou para o canto inferior direito da foto, e o "GK" saiu do lado do nome.
- Sem ordem de trocas, o administrador escolhe quem começa: toca num titular e num reserva do mesmo time.

**Mudanças**
- O sorteio exige um goleiro por time: com 1 goleiro confirmado ele não é feito; com 2, só 2 times; com 3, só 3 times.
- Com ordem de trocas, não dá mais para trocar titular por reserva do mesmo time; quem começa segue a ordem ("Reordenar trocas").

**Correções**
- Tocar em dois jogadores do mesmo time não reorganiza mais as trocas; o app avisa para escolher jogadores de times diferentes.
- O sorteio não coloca mais dois goleiros no mesmo time.

### 2C.2 · 10/12/2026
**Novidades**
- Escolha dos tipos de notificação no Perfil, separados por função.
- Financeiro com filtro por mês: resumo, situação de cada jogador, contas a pagar e extrato do mês.
- Ranking mostra as últimas 5 partidas, com "Ver mais", filtro por mês e "Sem amistosos".
- Jogadores de linha no padrão do tipo do grupo (Society 6, Futsal 4, Campo 10), editável.
- Futsal com desenho de quadra e o termo "quadra".

**Melhorias**
- O botão voltar do celular funciona dentro do app.
- A tela rola sozinha até a edição aberta.
- Campo com 11 por time organizado em 3 fileiras, sem nomes sobrepostos.
- Lista de lances com rolagem quando passa de 10.

**Correções**
- A lista de mensalistas inativos na pelada não fecha mais ao tocar num jogador.

### 2C.1 · 10/12/2026
**Melhorias**
- As abas do grupo mostram em vermelho o número de pendências.

### 2C · 10/12/2026
**Novidades**
- Financeiro do grupo, opcional: mensalidades, avulsos, goleiro de aluguel, campo e caixa.
- "Já paguei" com PIX do grupo e confirmação do tesoureiro.
- Avisos de vencimento, de atraso e de pagamento.
- Multas opcionais.

**Mudanças**
- Quem está com pagamento atrasado ou inativo fica na espera até a liberação de um administrador.
- O app passa a funcionar só com conta; foram retirados o uso sem conta, as peladas salvas no aparelho, o backup e as importações do app antigo.

### 2B.3
**Novidades**
- Notificações no celular.

### 2B
**Novidades**
- Sorteio, campinho com imagem para compartilhar, partida ao vivo sem internet, ranking e estatísticas.

### 2A
**Novidades**
- Agenda e lista de presença com espera, desistências e faltas.

### 1
**Novidades**
- Contas, perfil, grupos, convites e papéis.
