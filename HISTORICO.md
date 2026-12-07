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
