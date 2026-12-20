# Playbook: uma versão só, com contas de demonstração

O que foi feito no Praxis em dezembro de 2026 e como repetir em outro projeto (o próximo é o **Kairos**).
Escrito para o Claude que for fazer isso lá. Leia tudo antes de mexer em qualquer coisa: a ordem importa e
há passos que não têm volta.

## O resultado

- **Um deploy só** (um projeto na Vercel) ligado a **um banco só** (um projeto no Supabase). Nada de "versão
  demo" e "versão oficial" separadas, nenhum interruptor de modo no código, nenhum texto que diga qual é qual.
- A tela de login (`/login`) é um **seletor de contas**: um cartão por cargo, um clique entra. Sem campo de
  e-mail e senha.
- O login com e-mail e senha existe numa **rota sem link** (`/acesso`), para a equipe de suporte e para contas reais.
- As contas de demonstração são de uma **empresa fictícia** com dados que parecem de verdade.
- O dono do projeto mantém uma conta de **suporte** (e-mail fictício, senha só dele) que entra pelo `/acesso`.

## Decisões que já foram tomadas (e por quê)

| Decisão | Por quê |
|---|---|
| Tirar o modo de dados de teste (mock) por inteiro, não só esconder | Código morto com `if (modo)` em 145 lugares é onde os bugs moram. Uma versão só significa um caminho só. |
| Senhas das contas demo **públicas e escritas no código** | O login é de um clique, então a senha precisa estar no front de qualquer jeito. Variável de ambiente `VITE_*` não esconde nada. Use uma senha que o dono não usa em nenhum outro lugar. |
| Senhas **diferentes por conta** | Foi o que o dono escolheu. Uma por cargo funciona igual. |
| O dono digita as senhas das contas no painel do Supabase | O Claude não digita senha em site nenhum. Ele prepara tudo e o dono cria os logins (Authentication > Users > Add user, **Auto Confirm User** marcado). |
| Botão principal da landing vira **"Ver a demonstração"** → `/login` | Com uma versão só, o caminho principal é conhecer o produto pelas contas prontas. O WhatsApp fica no rodapé. |
| Remover o login com Google | O dono não quis. Não deixe código órfão (botão, função, ícone, texto nos Termos). |
| Empresa fictícia com nome próprio (no Praxis: "Alvorada Verde Incorporações") | Nunca use dados reais de cliente numa demo pública. |

## Ordem de execução

### 0. Antes de tudo

1. **Backup do banco.** Projeto gratuito do Supabase pausa; mesmo pausado dá para baixar pelo painel:
   Database > Backups > *Download backups*. Confira o arquivo (`gzip -t`, tamanho, fim do dump). Um arquivo
   parcial não é backup.
2. **Perguntar o que fica.** Qual empresa/conta é a "real" e quais podem ser apagadas. Apagar usuário e
   empresa não tem volta. Liste exatamente o que vai sair e peça confirmação.
3. **Cuidado com a conta pessoal do dono.** Se ele entra por Google, ele não tem senha. Antes de apagar o
   login dele, crie a conta de suporte nova e **peça para ele testar a entrada**. Só depois apague o antigo.

### 1. Unificar o código

- Ache **todos** os pontos do interruptor: `grep -rn` pelo nome da variável de modo, pelas flags
  (`isSupabase`, `DEMO_MODE`, `VITE_DATA_SOURCE`...), por "demonstração", "demo", "oficial", "mock".
- Se os tipos moram junto dos dados de teste (aconteceu no Praxis: `src/mocks/*` tinha os tipos do app),
  **mova os tipos para a pasta de cada módulo antes de apagar os dados**.
- Funções que ficaram com parâmetro sem uso depois de tirar o ramo de teste (ex.: `userId` que o banco já
  pega do `auth.uid()`): remova o parâmetro e ajuste quem chama. O TypeScript aponta todos.
- Renomeie o que só tinha nome enganoso (no Praxis, `finishGoogleCodeSignup` servia ao fluxo "entrar em
  uma empresa com código" e nada tinha a ver com Google).
- `tsc` limpo, `build` limpo e **um teste de fumaça**: logar com cada cargo e abrir toda rota, procurando erro
  de console e tela vazia (foi um script Playwright de ~40 linhas; roda em 1 minuto).
- Título da aba, README, `.env.example`, comentários: nada pode mencionar dois modos.

### 2. Banco e empresa de demonstração

- Script de seed **no repositório**, em partes numeradas, comentado, que dá para rodar de novo
  (`supabase/seed/demo_alvorada_verde.sql`). Cada parte começa com `where not exists`/`on conflict` quando
  possível.
- Dados que "parecem uso real": documentos com **versões**, procedimentos com autores, avisos entre as contas,
  histórico de conclusões para os gráficos não ficarem vazios, atividade com datas espalhadas pelos últimos dias.
- **Armadilhas do seed** (todas aconteceram):
  - O seed roda sem usuário logado, então os gatilhos de auditoria gravam "Sistema" como autor e tudo na mesma
    hora. Corrija depois com um `update` atribuindo autor e espalhando as datas.
  - Regras que escondem o que aconteceu **antes** da pessoa entrar (escopo por data de entrada): se o perfil
    foi criado depois dos avisos, a pessoa não vê nada. Ajuste `created_at` dos perfis.
  - Registro sem autor (`created_by` nulo) pode ficar visível para todos (rascunho, por exemplo). Preencha o autor.
- **Teste cada cargo fazendo a ação principal dele**, não só abrindo telas. No Praxis isso achou um bug real
  que estava em produção sem ninguém notar: o colaborador não conseguia marcar etapa de procedimento nem
  concluir (migração 059 restringiu o UPDATE ao autor/gestor/admin, e marcar etapa é um UPDATE na mesma linha).
  A correção foi uma política extra mais um gatilho que só deixa mexer nas colunas de andamento (061).

### 3. Telas de entrada

- `/login`: seletor de contas. Ao passar o mouse num cartão, o painel ao lado mostra o que aquele cargo acessa
  (no Praxis, a logo vira uma fórmula: `Praxis(gestor) = { módulos }`). Cartões do **mesmo tamanho**, sem
  texto de enchimento.
- `/acesso`: e-mail e senha, "esqueci minha senha", sem link em lugar nenhum.
- Fundo único e animado na tela toda (não dois painéis de cores diferentes), "Voltar" no canto de cima à
  esquerda alinhado ao título, logo alinhada ao conteúdo da outra coluna.
- Pontos de saída (reset de senha, cadastro) levam para `/acesso`.

### 4. **Proteger as contas de demonstração** (não pule)

Com uma versão só, as contas demo escrevem no **banco de verdade** e qualquer visitante pode ser o
proprietário. Sem proteção, alguém exclui a empresa, desativa as outras contas ou troca a senha, e a demo
quebra para todo mundo. Duas camadas:

1. **Na tela:** uma função `isDemoEmail(email)` (domínio fictício, ex. `@alvoradaverde.demo`) esconde troca de
   senha e "Zona de perigo" (excluir empresa/conta, sair da empresa) para essas contas.
2. **No banco** (migração `062_protect_demo_accounts.sql`): gatilhos que barram, quando há usuário logado,
   apagar/desativar as contas demo, mudar cargo/setor/empresa delas e excluir/renomear/desativar a empresa
   demo. Chamadas sem usuário (SQL editor, service role) passam, para o seed continuar funcionando. Isso
   cobre também as RPCs de exclusão, porque os gatilhos disparam dentro delas.

O que **não** dá para barrar por SQL é a troca de senha pela API de autenticação; por isso a camada da tela.
Se acontecer, o conserto é redefinir a senha pelo painel (Authentication > Users). Mantenha o seed para repor
os dados.

### 5. Vercel e Supabase

- O dono apaga os projetos antigos e cria **um** (nome definitivo). Variáveis: só as do Supabase
  (`VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` no Vite; `NEXT_PUBLIC_SUPABASE_*` no Next).
  Nenhuma variável de "modo".
- No Supabase, Authentication > URL Configuration: **Site URL e Redirect URLs com o domínio novo**. O link de
  "esqueci minha senha" usa `window.location.origin` e só funciona se o domínio estiver na lista.
- O README não pode apontar para o domínio antigo.
- Projeto gratuito pausa por inatividade (~7 dias). Aceito pelo dono no Praxis; avise.

### 6. Gravações da landing

Vídeos de tela com **cursor que parece de verdade**. O kit está em `docs/recording-kit/`.

- Playwright dirige o app real; um overlay desenha o cursor (o screencast não captura o do sistema).
  Movimento em curva Bézier com aceleração e frenagem, às vezes passa do alvo e volta, pausa antes de clicar,
  encolhe um pouco ao clicar, **sem "pulso" de clique**. Digitação com intervalos irregulares. O formato do
  cursor segue o `cursor:` computado do elemento (seta, mãozinha, cursor de texto).
- Quadros pelo screencast do Chrome (com carimbo de tempo) → ffmpeg com `concat` e duração por quadro →
  **VP9** (`-crf 40`, 30 qps, 1280×800). Resultado: 300 a 700 KB por vídeo de 15 a 25 s.
- **Orçamento de peso:** o vídeo do herói é o único que baixa ao abrir a página. Os demais com
  `preload="none"` e só tocam quando visíveis. Faixa de telas no rodapé: cada ladrilho mostra uma imagem de
  uns 10 KB e só carrega e toca o vídeo quando entra na tela (reaproveitando vídeos já baixados). Imagens em
  WebP. Antes: 14,6 MB de vídeo; depois: 2,6 MB.
- **Gravar escreve no banco real.** Anote o horário de início e, no fim, desfaça o que for posterior a ele
  (avisos, notificações, atividade, andamento/conclusões). Confira com um `select count(*)` que voltou ao
  estado de antes. Se um passo falhar no meio, zere o estado antes de gravar de novo.
- **A gravação precisa usar a interface "normal".** Ampliar a interface (fonte-raiz maior) deixa o layout
  apertado e faz o texto estourar o card. Foi o erro que o dono achou nos vídeos. Mantenha a checagem de
  texto fora do card rodando **durante** a gravação (já está no `lib.mjs`).
- O dono pediu: "tem que parecer real, dá para ver que o de hoje é cursor falso". Vale revisar quadros ao
  longo do vídeo antes de aceitar.

### 7. Verificação final (todas obrigatórias)

- Teste de fumaça: cada cargo × cada rota, sem erro de console.
- Varredura de texto que sai do card ou é cortado, em desktop, notebook, tablet, celular e celular pequeno,
  incluindo a landing e as telas públicas. **Teste o detector** plantando um card quebrado de propósito: um
  detector que nunca acha nada não prova nada.
- Medir o peso real: bytes de vídeo e imagem com a página só aberta, e depois de rolar tudo.
- Tela de login: clicar em **cada** cartão no site publicado e entrar.

## Regras de convivência (aprendidas)

- **Regra do dono:** nunca cortar texto com reticências (`truncate`, `line-clamp`). Quebre a linha e deixe
  o card crescer. Use grade `repeat(auto-fill, minmax(15rem, 1fr))` em vez de colunas fixas por breakpoint.
- **Commit por módulo**, em inglês, curto, objetivo. **Sem** `Co-Authored-By` nem menção a Claude/Anthropic
  em commit nem em PR (regra global do dono).
- **SQL no editor do Supabase: cole, não digite.** Digitar um script grande pelo navegador trava a aba. Grave
  o SQL em arquivo e copie para a área de transferência (`Set-Clipboard`; se falhar com "operação não
  bem-sucedida", repita com pausa). O Supabase pede confirmação antes de rodar comando que parece destrutivo.
- **Não digite senha**, nem a do dono nem a das contas. Prepare o formulário e peça para ele terminar.
- A aba do Supabase pode deslogar entre uma tarefa e outra. Peça o login e continue.
- Só aplique migração que **muda regra de segurança** depois de o dono dizer que sim, descrevendo o que muda.
- Antes de afirmar que algo funciona, **teste de verdade** com o cargo certo (foi assim que o bug da 059 apareceu).

## Específico do Kairos (conferido no código em dezembro de 2026)

O Kairos já tem uma demonstração, mas feita de outro jeito que o Praxis tinha:

- **Next.js 16 (App Router) + `@supabase/ssr`**, não Vite. Variáveis `NEXT_PUBLIC_*`; o login fica em
  `app/auth/login`, `app/auth/callback`, `proxy.ts`, e as escritas são **server actions** em `app/actions/*`.
- **`lib/demo.ts` já existe**: `DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === "true"`, ligado só num **deploy
  separado da Vercel que aponta para o mesmo Supabase**. Quando ligado, as server actions começam com
  `if (DEMO_MODE) return bloqueadoNoDemo()`: **a demo é somente leitura**. As credenciais da barbearia demo
  já são públicas na tela de login.
- Ou seja, o "dois deploys" do Kairos é a flag de **ambiente**. Para ficar uma versão só, troque a flag de
  ambiente por uma checagem **por conta** (o e-mail do usuário logado, como o `isDemoEmail` do Praxis) dentro
  do mesmo `bloqueadoNoDemo()`, e apague a variável `NEXT_PUBLIC_DEMO_MODE` e o deploy extra. As 19 telas que
  já chamam `bloqueadoNoDemo()` continuam funcionando.
- **Vantagem sobre o Praxis:** como as escritas da demo já são bloqueadas, o passo 4 (proteger as contas
  demo) é bem mais barato. A checagem por conta nas server actions já impede que o visitante apague ou
  desative qualquer coisa. Mantenha a demo somente leitura, a menos que o dono peça o contrário.
  Se ela passar a gravar, aplique todo o passo 4 (inclusive os gatilhos no banco).
- **O cliente** da barbearia usa a página pública de agendamento (`app/b/[slug]`), sem conta. A demo
  provavelmente precisa dos cartões **dono** e **barbeiro** (equipe), e um link para a página pública do cliente.
- **E-mails de verdade saem do sistema** (Resend: confirmação e lembrete por cron em `/api/cron/lembretes`).
  E-mail para um endereço fictício vira *bounce* e mancha a reputação do domínio de envio. **Bloqueie o envio
  para os e-mails das contas e dos clientes da demonstração.**
- O dono avisou que o Kairos terá **redesign total da página**. Faça a unificação primeiro e o redesign
  depois, ou as gravações e capturas ficam velhas. A landing do Kairos é outra identidade (barbearia à noite,
  fontes Big Shoulders e Barlow, ouro velho): o kit de gravação serve, os roteiros e o tema não.
- O README do Kairos aponta para `kairos-demo-rouge.vercel.app`: troque quando o projeto único existir.
