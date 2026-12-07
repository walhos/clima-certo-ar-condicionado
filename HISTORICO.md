# HISTORICO — Clima Certo (Ar-Condicionado)

## Ciclo 1 — Redesign Scroll-Driven (3D Three.js + Transição Térmica)
- **Data:** 2026-12-07
- **Escopo aprovado pelo usuário:**
  1. **Ato 1 (Ar-condicionado em scroll 3D):** Aparelho Split Inverter 3D em Three.js abrindo em vista explodida peça por peça conforme o scroll, revelando cada serviço da Clima Certo (Instalação, Diagnóstico, Higienização, Preventiva, Corretiva/Inverter, PMOC).
  2. **Ato 2 (Scroll do próprio site):** Sequência guiada por scroll de **transição térmica (32°C → 21°C)** transformando atmosfera, cor, luz e indicador de temperatura ao vivo enquanto revela dores, método em 3 passos e planos (Residencial, Comercial, PMOC).
  3. **Direção visual:** Escuro técnico estilo Apple Pro (obsidiana/grafite, alumínio escovado, azul gelo `#38BDF8`, cobre `#D97742`), tipografia sans-serif técnica limpa, texto enxuto.
  4. **Fechamento:** Agendamento/simulador rápido de visita técnica e rodapé discreto de demonstração (`noindex, nofollow`).
- **Pipeline:** `eng frontend` (build + prints 1440px/375px) → `eng review` (auditoria visual, funcional, WebGL/scroll e a11y) → `eng devops` (push + GitHub Pages).

### Entregue
- Protótipo anterior de SVGs serializados (`assets/scene-0*.svg` + `scrub-engine.js`) substituído por cena Three.js real, montada por primitivas: carcaça chanfrada com display `21°C`, aleta, painel articulável, duplo filtro HEPA translúcido, serpentina cobre/alumínio, turbina girando, PCB Inverter e partículas de ar. Iluminação em 3 pontos + rim light azul gelo; câmera e explosão dirigidas por estágio de scroll.
- **Ato 1:** viewport sticky com `lerp` (scrub suave), progresso por estágio, rail de 6 etapas clicáveis, contador `01/06`, anotações técnicas e 6 blocos de serviço. Fallback SVG + aviso quando WebGL/CDN falha (`no-3d`), respeitando `prefers-reduced-motion`.
- **Ato 2:** HUD sticky com `32.0°C → 21.0°C` interpolado; painel quente (âmbar/cobre), método em 3 passos (transição) e conforto (azul-gelo) com planos Residencial, Comercial & Clínicas e PMOC.
- **Ato 3:** simulador (tipo de imóvel, quantidade, serviço, prazo) com resumo montado via `textContent`/`createElement` — sem `innerHTML` — e faixa de referência honesta, sem envio de dados. Rodapé fora do `<main>` com `Demonstração de portfólio · Clima Certo`.
- Header glass fixo com âncoras, CTA `Agendar visita` e menu mobile acessível (`aria-expanded`/`aria-controls`, fecha no ESC e ao navegar).
- `index.html` + `styles.css` + `main.js`; Three.js `0.170.0` via importmap/jsdelivr com `import()` dinâmico para a UI seguir funcionando se a CDN falhar.
- `meta robots noindex, nofollow`; `overflow-x: clip` em `html`/`body`; sem `transition: all` e sem animar `width/height/top/left`.

### QA executado
- **Desktop 1440×915:** `overflowX = 0`; canvas 907×915; `no-3d = false`; cena e fontes carregadas; 6 estágios mapeados (01→06) e rail sincronizado; transição térmica chega a `21.0°C` no painel de planos; simulador atualiza faixa/tempo; `diagnostics = []`.
- **Mobile 375×844 (DPR 2):** `clientWidth = 375`, `overflowX = 0`; canvas 375×844 com bitmap 750×1688 (`Math.min(dpr, 2)`); nav desktop oculta e botão de menu visível; menu abre/fecha com `aria-expanded` correto e ESC devolve foco ao botão; painéis térmicos e planos sem corte; simulador funcional.
- **Fallback:** forçando `no-3d` o SVG aparece, o canvas some e não há overflow. `prefers-reduced-motion` desativa o scrub animado sem quebrar layout.
- **Estático:** HTML balanceado, sem IDs duplicados, sem `innerHTML` no JS, rodapé após `</main>`.

### Evidências (ignoradas no git)
- `prints/desktop-1440-hero.png`
- `prints/desktop-1440-exploded.png`
- `prints/desktop-1440-thermal.png`
- `prints/mobile-375-hero.png`
- `prints/mobile-375-exploded.png`

### Pendências / próximos ciclos
- Auditoria independente do `eng review` (visual, funcional, WebGL/scroll e a11y).
- Publicação (push + GitHub Pages) pelo `eng devops`.

## Ciclo 2 — Correção de 5 bugs visuais apontados na inspeção
- **Data:** 2026-12-07
- **Origem:** inspeção do chefe sobre os 5 prints do Ciclo 1.

### Correções
1. **Clipping no estado fechado:** serpentina, filtros, turbina, PCB e chicotes recuados em Z (fins com profundidade 0,36 → 0,24; `coil.z -0,01`; `filters.z 0,09`; `turbine.z -0,02`; `pcb.z 0,04`; `panelBack.z 0,117`). A barra solta acima do topo (`shellEdge` em `y 0,3` atravessando a tampa) foi removida. Medição em espaço local: maior Z interno = `0,110` contra face interna da tampa em `0,125` → 15 mm de folga, sem interseção nem z-fighting.
2. **Rail sobre o 3D (desktop):** `.stage-canvas` passou a reservar `268px` à direita em `min-width: 981px`. Canvas útil de `639×915`, rail começa em `1178px` e o modelo termina em `1080px` (91 px de respiro). Zero sobreposição em todos os estágios.
3. **Vista explodida cortando peças:** câmera deixou de usar `fit` fixo por aspecto e passou a medir a caixa real das peças (`measureBox(0/1)`), calculando por estágio a distância que mantém todos os cantos dentro de `0,86` de NDC (`fitDistance`). A distância interpola com a abertura (`closedDistance` → `openDistance`), então a vista explodida recua o suficiente em 1440 e 375. Alvo do estágio 04 recentrado (`[0, -0,02, 0,14]`).
4. **Colisão no HUD térmico:** legenda da barra (`32 / 24 / 21`) e linha `ALVO 21.0 °C` agora em linhas distintas — `margin-top` do `.thermo-target` de `14px → 30px` (mobile `10px → 30px`). Folga medida: desktop 10,6 px, mobile 10,7 px, em todo o range 32 → 21. No mobile o painel térmico ganhou `padding-top` `118px → 132px` para o HUD não encostar no título (17 px de respiro).
5. **Texto truncado no mobile:** removidos os `-webkit-line-clamp`/`overflow: hidden` dos parágrafos de serviço e do `.thermal-lede` em ≤980px. Varredura de todos os `p/h1/h2/h3/li` em 375px nos 6 estágios e no Ato 2: nenhum elemento com `scrollHeight > clientHeight` + `overflow: hidden`.

### QA executado (pós-correção)
- **Desktop 1440×915:** `diagnostics = []`; `overflowX = 0`; canvas `639×915`; modelo fechado `441×221` px dentro do canvas (margens 107/91); explodido `492×306` px (margens 105/42); rail e anotações sem cruzar o palco (anotações entre `x 674–1095`, rail em `1178`); HUD `32.0 °C` e `ALVO 21.0 °C` separados.
- **Mobile 375×844:** `clientWidth = 375`; `overflowX = 0`; nenhum texto cortado nos 6 estágios; HUD térmico com 10,7 px entre ticks e alvo e 17 px até o `h2`; conteúdo do painel térmico termina em `691px` (153 px de folga).
- **Recaptura:** os 5 prints foram substituídos e foi adicionado `prints/desktop-1440-thermal-hot.png` (início do Ato 2, 32 °C).

### Evidências (ignoradas no git)
- `prints/desktop-1440-hero.png`
- `prints/desktop-1440-exploded.png`
- `prints/desktop-1440-thermal.png`
- `prints/desktop-1440-thermal-hot.png` *(novo)*
- `prints/mobile-375-hero.png`
- `prints/mobile-375-exploded.png`

## Ciclo 3 — Ato 1 em tela cheia, abertura limpa e callouts por peça
- **Data:** 2026-12-07
- **Origem:** rodada de build do Ciclo 2 pedida pelo chefe depois da correção dos 5 bugs visuais.
- **Escopo:** o 3D do Ato 1 deixa de dividir a tela em coluna e passa a ocupar o viewport inteiro; o hero aparece só na abertura e cada peça ganha um callout flutuante com texto próprio. Ato 2 (transição térmica) e Ato 3 (simulador) permanecem intocados.

### Entregue
- **Palco full-viewport:** `#scene` como `position:absolute; inset:0` em `100vw × 100dvh` (canvas `1440×915` no desktop e `375×844` no mobile), com `.stage-scrim` e grade de fundo por cima do canvas em vez da divisão em duas colunas.
- **Hero só na abertura:** `.stage-hero` com título curto + uma linha + indicação de scroll. `initHero()` marca `#servicos[data-intro="true"]` com `progress < 0.05`; fora do intro o hero vai a `opacity: 0` e `pointer-events: none`. O callout 01 também fica oculto no intro para a abertura ficar limpa.
- **Callouts flutuantes:** 6 artigos `data-callout`/`data-side` em card glass escuro (340 px no desktop, full-width no mobile), com pin/linha indicadora no desktop. Textos por etapa: 01 Aparelho & Instalação — "Instalação limpa e silenciosa"; 02 Painel & Sensores — "Diagnóstico antes de mexer"; 03 Filtros de Ar — "Higienização profunda"; 04 Serpentina & Dreno — "Limpeza preventiva"; 05 Turbina & Placa — "Conserto com garantia"; 06 Sistema Completo — "Cuidado contínuo (PMOC)".
- **Corpo em 2 linhas no mobile:** os textos de 02, 04 e 06 foram encurtados (sem perder o sentido) para eliminar a última linha órfã; os 6 callouts ficam com 1 linha de título + 2 linhas de corpo e `scrollHeight = clientHeight`.
- **Enquadramento por área livre:** `readSafe()` reserva o card de um lado + rodapé no desktop e topo + faixa inferior no mobile; `fitDistance()` mede a caixa real das peças e `applyView()` aplica `camera.setViewOffset` com lerp, centralizando o modelo na área livre sem cortar peças.
- **Rail discreta:** só números no desktop (label acessível em `sr-only`), oculta no mobile; rodapé do palco com contador `01 / 06` e progresso.
- **Acessibilidade:** `noindex, nofollow` mantido, sem `innerHTML`, navegação por teclado no rail e textos alternativos preservados.

### QA executado
- **Desktop 1440×915:** `diagnostics = []`; `overflowX = 0`; canvas `1440×915`; no scroll 0 o hero está visível (`460×246` em `72,532`, opacidade 1) e o callout 01 oculto; no estágio 04 o hero está em `opacity 0` / `translateY(-10px)`, o callout ativo é `340×140` em `1028,665`, o modelo ocupa `x≈151–1017` (pin em `980–1017`) e `y 276–699`, sem tocar o card nem o rail.
- **Mobile 375×844:** `clientWidth = 375`; `overflowX = 0`; canvas `375×844`; hero `343×140` na faixa inferior; aparelho nos ~65% superiores (`x 53–335`, `y 299–415` no estágio 04); callout ativo `343×118,7` em `y 707–826` (~14% da altura), 1 linha de título + 2 linhas de corpo, zero truncamento nos 6 estágios.
- **Recaptura:** os 4 prints obrigatórios foram substituídos (`desktop-1440-hero`, `desktop-1440-exploded`, `mobile-375-hero`, `mobile-375-exploded`); `desktop-1440-thermal` e `desktop-1440-thermal-hot` permanecem do ciclo anterior.
- **Escopo:** `git diff` restrito a `index.html` (Ato 1), `styles.css` (palco/callouts) e `main.js` (`initHero`, `readSafe`, `fitDistance`, `measureShots`, `applyView`, `resize`); Ato 2 e Ato 3 sem alteração.

### Evidências (ignoradas no git)
- `prints/desktop-1440-hero.png`
- `prints/desktop-1440-exploded.png`
- `prints/mobile-375-hero.png`
- `prints/mobile-375-exploded.png`
