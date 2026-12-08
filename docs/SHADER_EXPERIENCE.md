# Experiência visual 3D — implementação experimental

## Escopo

A hero apresenta um torus procedimental com iluminação especular e de borda, leve deformação animada e movimento responsivo ao cursor. É uma implementação original inspirada em técnicas comuns de sites 3D interativos, não uma cópia do shader.se.

O portfólio continua baseado em Astro + Vue e build estático para Cloudflare Pages. O efeito emprega **WebGL2 + GLSL ES 3.0** puro, sem Three.js, WebGPU/TSL ou novos serviços/dependências. Esta primeira etapa prioriza validar a linguagem visual antes de migrar para um motor 3D.

## Arquivos alterados

- `src/components/interactive/ShaderHero.astro` — wrapper semântico e links para projetos.
- `src/scripts/shader-hero.ts` — shaders, raymarching, ponteiro e controle de animação.
- `src/styles/shader-hero.css` — visual, responsividade e fallback.
- `src/components/sections/Hero.astro` — integra a cena sem alterar a apresentação textual.
- `src/layouts/BaseLayout.astro` — registra o CSS global da cena.

## Proteções de experiência

- Canvas decorativo `aria-hidden`; navegação por teclado preservada para links reais.
- Fallback estático quando WebGL2 não está disponível.
- Não inicia a animação com `prefers-reduced-motion: reduce`.
- Em larguras até 800px, usa apenas forma estática discreta, evitando uso de GPU na hero.
- Suspende frames quando a cena fica fora da viewport ou a guia está oculta.
- Limita a renderização a ~30 FPS e a resolução a 1,3 DPR.
- Não requisita modelos nem assets externos.

## Checklist de validação antes de merge

Esta branch foi criada por edição remota no GitHub. **Build, testes e inspeção visual real ainda não foram executados aqui.**

1. `npm ci && npm run check && npm run lint && npm run format:check && npm run build`
2. `npm run test:unit && npm run test:links && npm test`
3. Conferir `/` e `/en/` em temas claro/escuro.
4. Mover o cursor na cena 3D, inspecionar console/WebGL e verificar se os links continuam clicáveis.
5. Conferir reduced-motion, navegadores sem WebGL2, largura 390px e teclado.
6. Confirmar que os headers CSP gerados não bloqueiam scripts ou assets.
7. Reavaliar Lighthouse, consumo de GPU, CLS e comportamento em aparelhos reais.
8. Fazer revisão visual humana antes de aprovar o pull request.

**Não faça merge sem aprovação visual e execução da CI.**
