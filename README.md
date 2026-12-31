# PlaquinhaSystem — Placas NFC + QR Code

Plataforma web para gerenciar placas físicas de avaliação (Google Reviews) via QR Code e NFC. O QR/NFC aponta para um link permanente da sua aplicação; o destino real é configurado no painel e pode ser trocado a qualquer momento sem reimprimir a placa.

## Stack

- **Next.js 16 (App Router) + TypeScript + React 19**
- **Tailwind CSS 4**
- **Supabase** (Postgres + Auth + RLS)
- **qrcode** (geração de QR em PNG/SVG)
- **pdf-lib** (PDF de impressão)
- **Vercel** (deploy)

## Funcionalidades

- Login administrativo (Supabase Auth)
- Dashboard com totais e últimos acessos
- CRUD de placas + cadastro em lote (gera códigos únicos)
- Link permanente por placa: `/r/{CODE}` (QR) e `/n/{CODE}` (NFC)
- Redirecionamento dinâmico com registro de acessos (QR/NFC separados)
- Gerador de QR Code (preview, copiar link, baixar PNG/SVG)
- Impressão em PDF (5 placas por página A4, seleção de placas)
- RLS: apenas admin autenticado gerencia dados; chave service role só no servidor

## Estrutura

```
src/
  app/
    (admin)/               # área autenticada (sidebar)
      dashboard/
      placas/              # listagem + /placas/[id] edição
      gerar-qr/
      impressao/
      configuracoes/
    login/
    r/[code]/route.ts      # redirect público (QR)
    n/[code]/route.ts      # redirect público (NFC)
    api/                   # rotas server-side (admin)
  components/
  lib/
    supabase/              # clients (browser/server/admin/middleware)
    db.ts                  # queries
    qr.ts                  # geração QR
    print-pdf.ts           # PDF 5 por página
    utils.ts
supabase/schema.sql        # tabelas + RLS
```

## 1) Configurar o Supabase

1. Crie um projeto em https://supabase.com (plano gratuito funciona).
2. Em **Project Settings > API**, copie:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (**NUNCA exponha no cliente**)
3. No **SQL Editor**, cole e execute o conteúdo de [`supabase/schema.sql`](supabase/schema.sql).
4. Em **Authentication > Providers**, garanta que **Email** esteja habilitado.
5. Em **Authentication > Users**, crie o usuário administrador (Add user → email + senha). 
   - (Opcional) desative "Confirm email" no provider ou confirme manualmente o usuário.
6. (Recomendado) Em `schema.sql` há um bloco comentado para restringir acesso por e-mail. Descomente, coloque seu e-mail e execute.

> As políticas RLS do schema permitem acesso a qualquer usuário **autenticado**. Como só você terá usuário no Auth, isso já isola o painel. Para endurecer, use a restrição por e-mail.

## 2) Rodar localmente

```bash
npm install
cp .env.example .env.local   # preencha as variaveis
npm run dev
```

Abra http://localhost:3000 — você será redirecionado para `/login`.

### Variáveis de ambiente

Veja [`.env.example`](.env.example):

- `NEXT_PUBLIC_SUPABASE_URL` — URL do projeto Supabase
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — chave anon (pública, segura com RLS)
- `SUPABASE_SERVICE_ROLE_KEY` — chave service role (**somente servidor**)
- `NEXT_PUBLIC_APP_URL` — URL base da aplicação (ex.: `https://seu-dominio.com`)
- `ADMIN_EMAIL` — (opcional) restringe o login a este e-mail

## 3) Deploy na Vercel

1. Suba o projeto para um repositório Git (GitHub/GitLab/Bitbucket).
2. Em https://vercel.com, **Add New Project** e importe o repositório.
3. Em **Settings > Environment Variables**, cadastre as mesmas variáveis do `.env.example`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_APP_URL` = `https://seu-dominio.vercel.app` (ou seu domínio)
   - `ADMIN_EMAIL` (opcional)
4. Deploy. A Vercel detecta Next.js automaticamente.

## 4) Domínio próprio

1. Na Vercel: **Settings > Domains** → adicione seu domínio e siga as instruções de DNS.
2. Atualize `NEXT_PUBLIC_APP_URL` para o domínio final (ex.: `https://placas.suaempresa.com`) e faça um redeploy.
3. No Supabase: **Authentication > URL Configuration** → ajuste **Site URL** e **Redirect URLs** para o domínio final.

> O QR Code/NFC deve apontar para o domínio final. Como o link é permanente (`/r/CODIGO`), configure o domínio antes de imprimir as placas definitivas.

## 5) Fluxo de uso

1. **Cadastrar placa** (menu Placas → Nova placa, ou cadastro em lote).
2. **Configurar destino** (editar a placa e colar o link de avaliação do Google).
3. **Gerar QR Code** (menu Gerar QR Code → baixar PNG/SVG).
4. **Imprimir** (menu Impressão → selecionar placas → Baixar PDF com 5 por página).
5. **Colar a placa** no estabelecimento. O QR e o NFC devem apontar para o mesmo link:
   - QR: `https://seu-dominio.com/r/NFC-0001`
   - NFC: `https://seu-dominio.com/n/NFC-0001`
6. **Trocar destino quando quiser**: edite a placa no painel — o QR/NFC físico continua o mesmo.

## Observações importantes

- **QR e NFC usam o mesmo destino**, mas rotas diferentes (`/r` e `/n`) para registrar a origem do acesso corretamente.
- O QR contém **apenas** o link permanente da placa, nunca o link direto do Google.
- A chave `SUPABASE_SERVICE_ROLE_KEY` é usada apenas em rotas server-side (redirect público e APIs admin). Nunca é enviada ao navegador.
- Para desfazer um vínculo sem perder o histórico, use "Desvincular" (mantém a placa, limpa destino) ou "Desativar".
- Números visuais na cartela podem ser renumerados na impressão; o **código interno** (`NFC-0001`) é o identificador permanente.

## Scripts

```bash
npm run dev     # desenvolvimento
npm run build   # build de produção
npm run start   # servir build
npm run lint    # lint
```
"# PlaquinhaSystem" 
