# Praxis

**Sistema de gestão do conhecimento da empresa: documentos, procedimentos e avisos num só lugar** · React · TypeScript · Supabase

[![Site no ar](https://img.shields.io/badge/site-online-FBBF24?style=flat-square)](https://praxis-ged.vercel.app)
[![React](https://img.shields.io/badge/React-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=white)](https://supabase.com)
[![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-3675B8?style=flat-square)](LICENSE)

O Praxis reúne o que a equipe precisa saber: biblioteca de documentos, procedimentos com checklist, avisos de passagem de turno e suporte. É para empresas que perdem conhecimento quando alguém sai ou o turno troca. Cada empresa fica isolada no banco, e cada cargo vê só os módulos liberados para ele.

🔗 **Site no ar:** [praxis-ged.vercel.app](https://praxis-ged.vercel.app)

![Página inicial do Praxis no computador e no celular](docs/img/preview.png)

## Sobre

Nasceu de um problema real da minha rotina no Grupo ACLF: falta de padronização e de centralização dos processos, o que atrasava a integração de quem chegava. Projetei a solução, modelei o banco e construí sozinho, do zero até a publicação.

- Várias empresas no mesmo sistema, cada uma isolada por Row Level Security no Postgres
- 3 cargos (proprietário, gestor e colaborador) e 6 módulos que o proprietário liga ou desliga por cargo
- Entrada de novos membros por código de convite, que expira em 5 minutos
- Biblioteca com pastas, favoritos, histórico de versões e envio de vídeo, imagem e PDF, ou link externo
- Procedimentos com checklist por etapas, responsável, tempo estimado, vídeo ou links e anexos, visíveis só para o departamento responsável (o proprietário vê todos)
- Avisos para uma pessoa ou para um setor inteiro, com resposta e marcação de lido
- Central de notificações com preferência por tipo de aviso
- Atividade: quem mudou o quê e quando, com filtro por tipo
- Suporte com chamados e chat entre o usuário e a administração
- Painel de manutenção para a equipe do sistema cuidar das empresas cadastradas
- Tema claro e escuro, e instalação como aplicativo (PWA)

## Contas de demonstração

A tela de entrada (`/login`) tem um cartão por cargo, de uma empresa fictícia, a **Alvorada Verde Incorporações**. Um clique e você está dentro, como proprietária, gestor ou colaboradora. Os dados são inventados e podem mudar a qualquer momento.

O login por e-mail e senha, usado pela equipe de suporte, fica na rota `/acesso`, sem link em nenhuma tela.

## Decisões de projeto

- O isolamento entre empresas é regra do banco (RLS), não filtro do front-end. No modo de demonstração não há banco, então essa regra não se aplica ali.
- O mesmo código roda em dois modos: demonstração (padrão, com dados em memória que voltam ao estado inicial ao recarregar) e Supabase (`VITE_DATA_SOURCE=supabase`). A conexão fica no código, desligada por padrão.
- Texto nunca é cortado com reticências. Os cartões quebram a linha e crescem.
- Os vídeos da landing são gravações do próprio app, feitas com Playwright e comprimidas em VP9.

## Stack

- **[React 19](https://react.dev)** e **[TypeScript](https://www.typescriptlang.org)**: interface
- **[Vite](https://vite.dev)**: build e servidor de desenvolvimento
- **[Tailwind CSS 4](https://tailwindcss.com)**: estilos
- **[Supabase](https://supabase.com)**: Postgres, autenticação, armazenamento de arquivos e tempo real
- **[React Router](https://reactrouter.com)**: rotas
- **[Framer Motion](https://www.framer.com/motion)** e **[Recharts](https://recharts.org)**: animações e gráficos

Não há servidor próprio. No modo Supabase, o front-end fala direto com o banco, protegido pelas regras dele. No modo de demonstração não há chamada de rede.

## Requisitos

- Node.js 20.19 ou superior (testado com a 24)
- Para o modo Supabase (opcional): uma conta no Supabase (o plano gratuito basta). A demonstração só precisa do Node.js.

## Como rodar localmente

Modo de demonstração (padrão, sem banco):

```bash
git clone https://github.com/joaobatis1a/praxis.git
cd praxis
npm install
npm run dev
```

Acesse `http://localhost:5173` e escolha um cartão na tela de entrada. Os dados são de demonstração e voltam ao estado inicial ao recarregar a página.

### Conectar ao Supabase (opcional)

1. Crie um projeto em [supabase.com](https://supabase.com).
2. No **SQL Editor**, rode os arquivos de `supabase/migrations/` em ordem numérica.
3. Copie `.env.example` para `.env.local` e preencha a URL, a chave anônima (Project Settings > API) e o modo de dados:

```bash
VITE_DATA_SOURCE=supabase
VITE_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anonima
```

4. Para ter as contas de demonstração no banco, crie em **Authentication > Users** (com "Auto Confirm User" marcado) os três usuários, um por cargo, com os e-mails e as senhas de `src/features/auth/demoAccounts.ts`. Depois rode `supabase/seed/demo_alvorada_verde.sql` parte por parte, como explicado no começo do arquivo.

Sem `VITE_DATA_SOURCE=supabase`, o app continua no modo de demonstração, mesmo com o `.env.local` preenchido.

## Build / deploy

```bash
npm run build
```

O resultado fica em `dist/`. As pastas `dist/` e `node_modules/` e os arquivos `*.local` não vão para o Git. O deploy é na [Vercel](https://vercel.com). No modo de demonstração não há variável para configurar. Para usar o Supabase, defina `VITE_DATA_SOURCE=supabase` e as duas `VITE_SUPABASE_*`. O `vercel.json` já redireciona todas as rotas para o `index.html`.

## Estrutura

```
praxis/
├── docs/
│   ├── img/              # captura de tela do README
│   └── recording-kit/    # scripts que gravaram os vídeos da landing
├── public/               # ícones, manifesto do PWA e service worker
├── src/
│   ├── components/ui/    # componentes de interface reutilizáveis
│   ├── features/         # um módulo por pasta (library, procedures, notices...)
│   ├── lib/              # cliente do Supabase, tema e utilitários
│   └── pages/            # página interna do design system
└── supabase/
    ├── migrations/       # banco, regras de acesso e funções, em ordem
    └── seed/             # empresa de demonstração
```

## Status do desenvolvimento

- ✅ Biblioteca, procedimentos, avisos, notificações, atividade e suporte
- ✅ Cargos e permissões, departamentos configuráveis e painel de manutenção
- ✅ Contas de demonstração e landing page
- 🚧 Manual de uso para cada cargo

## Créditos

- **Fontes**: Inter, Bricolage Grotesque e Geist, pelo [Google Fonts](https://fonts.google.com)
- **Ícones**: [Lucide](https://lucide.dev)
- A empresa, as pessoas e os documentos da demonstração são fictícios

## Autor

**João Batista Neto**
Desenvolvedor full-stack

- GitHub: [@joaobatis1a](https://github.com/joaobatis1a)
- LinkedIn: [joao-batista-silva-neto](https://linkedin.com/in/joao-batista-silva-neto)
- E-mail: [profissionalba1is1a@gmail.com](mailto:profissionalba1is1a@gmail.com)

## Licença

Distribuído sob a licença MIT. Veja [LICENSE](LICENSE).
