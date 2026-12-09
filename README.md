# Confeitaria Premium

Loja digital para confeitaria artesanal: site público editorial (Creme + Marrom Café + Mostarda), catálogo, carrinho, pedidos finalizados pelo WhatsApp e painel administrativo em `/admin`, tudo gerenciável pelo celular.

**Stack:** React 18 · TypeScript · Vite · Tailwind CSS · Supabase (Auth, Postgres, Storage) · React Router · Lucide Icons.
Sem gateway de pagamento e sem APIs pagas de WhatsApp (usa links `wa.me`).

> ## Abrir e publicar
> Os arquivos `index.html` e `admin/index.html` são versões autônomas geradas pelo build: abra qualquer um por duplo clique no Windows, Mac ou Linux. É necessário estar conectado à internet para carregar fotos e acessar o Supabase. Para desenvolvimento, rode `npm run dev` (ou use `iniciar.bat` no Windows); o site usa `site-app.html` e o painel usa `admin/admin-app.html`. Para publicar, envie a pasta `dist` para a Vercel.
> No site publicado, o painel fica em `/admin`; não há link para ele na navegação pública.

---

## 1. Instalar e rodar

Requisitos: Node.js 18+ e uma conta gratuita no [Supabase](https://supabase.com).

```bash
npm install
cp .env.example .env.local     # depois preencha (passo 2)
npm run dev                    # http://localhost:5173
```

Outros comandos: `npm run build` (checa os tipos e gera `dist/`), `npm run preview`.

## 2. Configurar o Supabase

1. Crie um projeto no Supabase.
2. Em **SQL Editor**, execute na ordem:
   - `supabase/migrations/001_schema.sql` (tabelas, GRANTs, segurança RLS, função de pedidos, bucket de fotos). **Pode ser executado de novo a qualquer momento** (idempotente) e também atualiza bancos criados pela versão anterior.
   - `supabase/migrations/002_seed_exemplos.sql` (**opcional**: categorias e 3 depoimentos fictícios)
   - `supabase/migrations/003_seed_produtos_demo.sql` (**opcional**: produtos demonstrativos com fotos, nomes, descrições, categorias e preços identificados como exemplo). Não duplica ao rodar de novo e não sobrescreve o que você editou.
3. Em **Project Settings > API**, copie a *Project URL* e a chave **anon public** para `.env.local`:
   ```
   VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
   VITE_SUPABASE_ANON_KEY=sua-chave-anon
   VITE_WHATSAPP_NUMBER=55DDDNÚMERO
   ```
   Nunca use a chave `service_role` no projeto. Preencha `VITE_WHATSAPP_NUMBER` apenas com o número comercial oficial; também é possível configurar o WhatsApp em Ajustes.

## 3. Autorizar o administrador

1. No Supabase, desative cadastros públicos em *Authentication > Sign In / Providers > Email > Allow new users to sign up*.
2. Em **Authentication > Users**, crie/invite o usuário administrador autorizado. Defina a senha diretamente no Supabase; não a coloque no site, no GitHub ou em arquivos versionados.
3. No SQL Editor, execute `supabase/scripts/authorize_admin.sql` após substituir o marcador pelo e-mail do usuário criado.
4. Acesse `/admin/login` ou `/admin`. O site público não exibe link para o painel. A rota `/admin/demo` contém dados isolados e somente para visualização.

## 4. Primeiros passos no painel

1. **Ajustes:** nome, logotipo, foto principal, WhatsApp (DDD + número), horários, taxa de entrega, pedido mínimo e formas de pagamento. Sem o WhatsApp configurado, o checkout avisa e não envia.
2. **Categorias** e **Produtos:** envie as fotos direto da galeria/câmera do celular (são reduzidas e convertidas para WebP antes do envio). Mudanças aparecem no site sem novo deploy.
3. **Depoimentos:** cadastre apenas depoimentos reais. Os de exemplo ficam marcados como fictícios; exclua-os quando tiver os seus.
4. **Pedidos:** altere o status e use “Conversar no WhatsApp” para falar com o cliente.

## 5. Como funciona o pedido

1. O cliente monta a sacola e preenche nome, WhatsApp, retirada/entrega, pagamento e observações.
2. O site chama a função `create_order` do banco, que **valida os dados e recalcula preços, entrega e total no servidor** (o valor enviado pelo navegador nunca é confiado), grava o pedido com status “Aguardando confirmação” e devolve o número (#1001, #1002…).
3. O WhatsApp da confeitaria abre com a mensagem pronta. **O cliente precisa tocar em enviar**; a tela final deixa isso claro e oferece um botão caso o navegador bloqueie a abertura automática.

## 6. Segurança

- RLS ativa em todas as tabelas. Público: só lê catálogo, ajustes e depoimentos ativos.
- Clientes **não** têm acesso às tabelas `orders`/`order_items`; só criam pedido pela função `create_order`. Dados de um cliente nunca ficam visíveis a outro.
- Escrita (produtos, categorias, ajustes, pedidos, fotos) restrita a administradores via `is_admin()`. A tela de login do site não é a proteção; o banco é.
- Nenhuma chave secreta no código. Use apenas a chave `anon`.
- Novos usuários não são promovidos a administradores automaticamente; mantenha o cadastro público desligado e autorize a conta do administrador em `public.admins`.
- Pedidos são públicos por natureza (qualquer visitante pode criar). Para evitar spam, ative CAPTCHA/limites de taxa no Supabase se necessário.

## 7. Publicar (deploy)

Qualquer hospedagem estática serve (Vercel, Netlify, Cloudflare Pages):

- Build: `npm run build` · Pasta de saída: `dist`
- Configure as duas variáveis `VITE_...` no painel da hospedagem.
- O painel é uma entrada independente (`admin/index.html`) e o roteamento de `/admin` e das subpáginas está tratado em `vercel.json`.
- Troque `seudominio.com.br` em `public/robots.txt` e `public/sitemap.xml` e ajuste as meta tags Open Graph em `index.html` (adicione uma `og:image` com a foto principal).
- Em Supabase > Authentication > URL Configuration, inclua o domínio publicado.

## 7.1 Se aparecer "Não foi possível carregar os dados do Supabase"

O aviso no topo do site mostra a mensagem REAL do Supabase, o código e a ação sugerida (nada é escondido nem substituído por dados falsos). Causas comuns:

| Código / texto | Causa | Solução |
|---|---|---|
| `PGRST205` / `42P01` ("schema cache") | tabelas não existem no projeto | rodar `001_schema.sql` |
| `42501` ("permission denied") | faltam GRANTs (projetos novos não expõem tabelas automaticamente) | rodar `001_schema.sql` de novo (já inclui os GRANTs) |
| `42703` (coluna inexistente) | banco criado pela versão anterior | rodar `001_schema.sql` de novo |
| "Invalid API key" / JWT | chave errada | copiar a chave **anon public** em Project Settings > API |
| "Failed to fetch" | URL errada, projeto pausado ou sem internet | conferir `VITE_SUPABASE_URL` |

Chaves secretas (`service_role` / `sb_secret_…`) são recusadas pelo site. Depois de alterar `.env.local`, reinicie `npm run dev`; na hospedagem, refaça o deploy.

## 8. Estrutura

```
admin/
├── index.html  entrada independente do painel
└── assets/     arquivos visuais próprios do painel
src/
├── components/   seções do site (Header, Hero, About, Catalog em carrossel, Footer, CartDrawer…)
├── pages/        Home
├── admin/        login, painel, produtos, categorias, pedidos, depoimentos, ajustes
├── hooks/        useStore (dados), useCart (sacola), useAuth (sessão)
├── services/     api.ts (todas as chamadas ao Supabase)
├── lib/          supabase, formatação, mensagem de WhatsApp, otimização de imagem
├── styles/       Tailwind + componentes base
└── types/
supabase/migrations/   SQL do banco
supabase/scripts/      autorização inicial do administrador
```

## 9. Observações

- **Visual:** reproduz a estrutura da referência (cabeçalho, hero com título gigante e foto redonda, seção editorial, carrossel arrastável "Descubra mais", rodapé com logotipo gigante). Paleta Café & Mustard: fundo creme/baunilha, textos em café/chocolate, CTAs em mostarda; o rodapé é a única faixa escura.
- Após alterar o projeto, `npm run build` atualiza `dist/` para publicação e os dois HTML autônomos para abrir por duplo clique.
- **Tipografia:** Cormorant Garamond (títulos e logotipo; serifa clara de alto contraste, a mais próxima livre da usada na referência) + Inter Tight (menu, textos, preços e botões; grotesca neutra estilo Helvetica). Carregadas pelo Google Fonts.
- **Fotos de demonstração:** vêm do Unsplash (licença Unsplash) por URL e são pedidas já no tamanho certo. Substitua pelas suas no painel (upload, convertido para WebP). O destaque do hero é o produto marcado como "Produto em destaque".
- **Preços demonstrativos:** produtos com "Preço demonstrativo" marcado mostram um asterisco e a nota "Valores demonstrativos" no site. Ao colocar o preço real, desmarque a opção no painel.
- O catálogo é atualizado ao abrir o site e ao voltar para a aba.
- As tags Open Graph são estáticas (site de página única).
