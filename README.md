# Priscila Holtermann — portfólio profissional

Site bilíngue para apresentar decisões e entregas de Quality Engineering, automação, performance e Engenharia de IA. O conteúdo distingue experiência profissional, estudos, planejamento e resultados observados.

## Arquitetura

```mermaid
flowchart LR
  A[Conteúdo público PT-BR / EN] --> B[Componentes Astro]
  T[Tokens de design] --> B
  B --> C[Build estático]
  C --> D[Preview e verificações]
  D --> E[Aprovação de publicação]
  E --> F[GitHub Pages]
```

O site usa Astro e TypeScript. `src/data/content.ts` reúne os textos localizados; as rotas `/pt/` e `/en/` compartilham apresentação. A arquitetura não exige servidor de aplicação ou armazenamento de dados pessoais.

## Desenvolvimento

Usar a versão de Node compatível com o `package.json` e instalar a árvore fixada com `npm ci` depois de existir `package-lock.json`. Executar `npm run` para listar os comandos implementados; scripts e configuração do projeto são a referência para desenvolvimento, build, preview e testes.

```powershell
npm ci
npx playwright install chromium firefox webkit
npm run dev
```

O preview abre em `http://localhost:4321/pt/` ou `/en/`. Os scripts Astro desativam telemetria sem alterar configurações globais.

```powershell
npm run check
npm run build
npm test
npm run audit:lighthouse
npm run audit:security
npm audit --audit-level=high
```

`npm run assets` regenera os dois PDFs públicos e a imagem Open Graph a partir dos dados sanitizados. Execute novamente o build para copiar os arquivos para `dist/`. Revise os PDFs renderizados antes de publicar. `npm run format` organiza o código. As referências visuais foram geradas em Windows; valide diferenças de fontes/renderização antes de renovar snapshots. A atualização deliberada usa `npm run test:update`.

Os PDFs usam os textos selecionados em `content[lang].resume`, os cargos e períodos da trajetória e a formação compartilhada com a landing page. O currículo inclui uma seção própria para o projeto autoral QAI Nexus. O gerador não utiliza documentos privados. A validação textual roda com `python scripts/validate-pdfs.py` em um ambiente com `pypdf`; gera texto extraído e `artifacts/pdf/validation.json`, conferindo páginas, ordem de leitura, headline, competências e links.

### QAI Nexus no portfólio

O MVP do QAI Nexus está concluído: uma execução real com dados sintéticos validou API, interface e persistência SQLite, com evidências correlacionadas. Quatro jobs de CI verificam código, fixture e dependências. A telemetria local e a consulta de eventos sintéticos no Grafana foram validadas; a Phase 5 mantém pendências de fechamento. Um RAG mínimo usa corpus sintético, embeddings Gemini e busca vetorial local, com referências e resposta de evidência insuficiente.

O repositório técnico e o código-fonte do QAI Nexus são privados. A landing page apresenta um vídeo curto e um resumo sanitizado dos artefatos da mesma execução, sem IDs de workspaces, credenciais, endpoints privados, policies completas, ADRs ou detalhes internos reproduzíveis. As consultas SQLite exibidas no vídeo são conferências manuais; o resultado do agente de dados vem dos artefatos registrados.

A demonstração tem acesso direto no início da página, capa conceitual e transcrição acessível em PT e EN. A imagem de evidências é ampliável e localizada por idioma; o vídeo aprovado permanece inalterado.

Artefatos estáticos de produção são gerados em `dist/`. A URL de origem e o caminho base de implantação devem corresponder ao endereço real do GitHub Pages antes de gerar canonical, hreflang e sitemap para publicação. Não usar um domínio fictício como URL de produção.

## Manutenção

1. Atualizar os dois idiomas em `src/data/content.ts`, preservando a política factual e de privacidade do projeto.
2. Preservar cargos oficiais, datas e limites das métricas. No QAI Nexus, distinguir capacidades validadas das frentes ainda em evolução e manter o código-fonte privado.
3. Atualizar o currículo público sanitizado quando houver mudanças relevantes; nunca substituir pelo currículo mestre original.
4. Executar as verificações pertinentes do projeto e revisar o preview em telas grandes e pequenas. Inspecionar teclado, foco, contraste e movimento reduzido.
5. Registrar resultados reais e pendências nos controles locais, que não fazem parte do repositório público. Aprovar alterações de exposição pública antes de publicar quando a autorização existente não as cobrir.

## Qualidade e publicação

A missão exige Playwright em Chromium, Firefox e WebKit, desktop/tablet/mobile, verificação de links e downloads, acessibilidade, erros de console, regressão visual e Lighthouse. Metas Lighthouse: 95 ou mais em Performance, Accessibility, Best Practices e SEO. A existência de testes não comprova sua aprovação: consultar os relatórios e o progresso da execução.

Publicação gratuita via GitHub Pages, condicionada à aprovação explícita do preview pela proprietária. Não enviar fontes privadas ao GitHub. O pipeline usa permissões mínimas e libera apenas o build estático revisado. Repositório: `PriscilaHoltermann/PriscilaHoltermann.github.io`; produção: `https://qainexus.com.br`.

`.github/workflows/quality.yml` executa checks, auditoria de dependências/segredos, build, testes e Lighthouse. `.github/workflows/deploy.yml` exige acionamento manual com `publication_approved=true`, executa o workflow de qualidade e só então publica. O GitHub Pages usa **GitHub Actions** como origem; a ação `configure-pages` fornece origem e caminho base reais ao build. O pipeline já foi validado em execução remota, mas cada nova publicação continua condicionada à aprovação explícita e ao resultado dos quality gates.

No build local, canonical/hreflang/sitemap usam localhost. Em implantação, `SITE_URL` e `BASE_PATH` vêm do Pages. Para um domínio personalizado, configure os valores reais e o DNS antes de construir. Não publique uma cópia do build local com canonical de localhost.

Relatórios extensos e screenshots ficam em `artifacts/`, ignorado pelo Git. Os 18 snapshots revisados ficam em `tests/portfolio.spec.ts-snapshots/` e são versionados. Fontes privadas nunca devem entrar em nenhum desses diretórios.
