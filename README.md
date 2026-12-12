# Mão Amiga

Plataforma que conecta quem quer ajudar a quem está organizando uma ação social: de instituições a uma cozinheira que prepara quentinhas e precisa de alguém com moto para entregar.

Cada ação é dividida em **funções** (cozinhar, entregar de moto, entregar de carro, embalar, servir, separar doações, arrecadar, apoio geral), cada uma com suas vagas. A pessoa voluntária escolhe a ação e a função em que pode ajudar.

A análise do problema e do modelo de negócio está em [docs/analise.md](docs/analise.md).

## O que o MVP faz

1. Cadastro e login como voluntária/o ou organizador/a (pessoa ou instituição).
2. Quem organiza cria ações com título, descrição, data, horário, local e vagas por função.
3. Quem é voluntário vê as ações abertas, filtra pelo que sabe fazer e se inscreve numa função.
4. Quem organiza vê os inscritos por função, chama pelo WhatsApp, remove inscrições e cancela ou reabre a ação.
5. O perfil mostra as ações organizadas e as participações (próximas e passadas). Um voluntário pode passar a organizar pelo perfil.
6. As telas demonstrativas de planos mostram o plano gratuito (até 10 voluntários por ação) e opções pagas; a tela de apoio apresenta contribuições voluntárias para a plataforma. Contratação e pagamentos ainda não estão habilitados.

## Tecnologia

- React 19, TypeScript, Vite, Tailwind CSS v4 e React Router.
- Firebase Authentication (e-mail e senha) e Cloud Firestore.
- As regras de segurança do Firestore garantem as regras de negócio, por exemplo: não passar do número de vagas, não se inscrever na própria ação e mostrar o telefone só para quem organiza.

## Rodar localmente

Pré-requisitos: Node 20 ou mais recente, pnpm, Java 11 ou mais recente (para os emuladores) e `firebase-tools` (`npm i -g firebase-tools`).

```bash
pnpm install
pnpm emulators      # terminal 1: Auth e Firestore locais (painel em http://localhost:4000)
pnpm seed           # terminal 2: dados de exemplo (use --limpar para recomeçar)
pnpm dev            # abre o app em http://localhost:5173
```

Em desenvolvimento (sem `.env`), o app usa os emuladores do projeto `demo-mao-amiga`. Nada vai para a nuvem.

### Contas de exemplo (fictícias)

Senha de todas: `maoamiga123`

| E-mail | Perfil |
| --- | --- |
| lucia@exemplo.com | Organizadora (pessoa): Dona Lúcia, cozinheira de quentinhas |
| semear@exemplo.com | Organizadora (instituição): Instituto Semear |
| mesacheia@exemplo.com | Organizadora (instituição): Coletivo Mesa Cheia |
| marcos@exemplo.com | Organizador (pessoa) |
| rafael@exemplo.com | Voluntário |
| ana@exemplo.com | Voluntária |

### Verificações

```bash
pnpm typecheck      # tipos
pnpm test:rules     # 39 verificações das regras de segurança (precisa dos emuladores)
pnpm build          # build de produção em dist/
```

## Estrutura

```
src/
  config/catalog.ts     categorias e funções (rótulo, ícone, dica)
  lib/                  conexão com o Firebase e formatação (datas, telefone)
  services/             acesso aos dados: users, actions, enrollments
  hooks/                sessão (AuthProvider) e carregamento
  components/           UI básica, layout e cartão de ação
  pages/                uma tela por rota
firestore.rules         regras de segurança
scripts/seed.mjs        dados de exemplo
scripts/test-rules.mjs  testes das regras
```

## Banco de dados (Firestore)

**`users/{uid}`**: perfil privado, que só o dono lê.
`name`, `role` (`voluntario` | `organizador`), `kind` (`pessoa` | `instituicao`), `phone` (só dígitos), `city`, `createdAt`.

**`actions/{id}`**: ação pública.
`title`, `description`, `category` (`quentinhas` | `alimentos` | `roupas` | `comunidade`), `date` (`AAAA-MM-DD`), `start`, `end`, `place`, `city`,
`tasks` (`{ [taskId]: { kind, name, needed, order } }`), `taken` (`{ [taskId]: número de inscritos }`),
`organizerId`, `organizerName`, `organizerKind`, `status` (`aberta` | `cancelada`), `createdAt`.

**`enrollments/{actionId}_{uid}`**: inscrição. O id fixo impede inscrição duplicada.
`actionId`, `volunteerId`, `organizerId`, `taskId`, `name`, `phone`, `note`, `createdAt`.

A inscrição e a saída são feitas numa transação que também atualiza `taken`. As regras só aceitam a mudança se o contador subir ou descer exatamente 1 e nunca passar de `needed`.

## Publicação

O app está publicado em **https://mao-amiga-inovahack.web.app** (projeto Firebase `mao-amiga-inovahack`).

- `.env.production` tem a configuração web do projeto. Essas chaves são públicas por natureza; quem protege os dados são as regras do Firestore. Só o build de produção usa esse arquivo, então `pnpm dev` continua nos emuladores.
- O `firebase.json` também ativa o login por e-mail e senha no deploy.

Para publicar uma nova versão (build, regras, índices, login e hosting):

```bash
pnpm run deploy
```

Para usar outro projeto, troque o id em `.firebaserc` e os valores em `.env.production`. O banco precisa existir antes (`firebase firestore:databases:create "(default)" --location southamerica-east1`).
