# Aumoria Helper ⚔️🎲

**Aumoria Helper** é uma aplicação web em **React + TypeScript + Vite** para facilitar rolagens de dados, gerenciamento de combate e suporte a fichas e magias em jogos de RPG. O projeto integra efeitos 3D para dados, temas personalizáveis e um histórico de rolagens usando `zustand`.

---

## ✅ Principais funcionalidades

- Rolagem de dados 3D (via `@3d-dice/dice-box`)
- Painéis para combate, magias e ficha de personagem
- Histórico e painel de rolagens
- Temas e assets organizados para fácil customização
- Código em TypeScript com verificação por `tsc` e build com `vite`

---

## 🛠️ Tecnologias

- React 19
- TypeScript
- Vite
- Tailwind CSS
- Zustand
- @3d-dice/dice-box

---

## 🚀 Começando localmente

**Pré-requisitos**

- Node.js (recomendado v18+)
- npm (ou outro gerenciador de pacotes)

**Instalação e uso**

1. Instale as dependências:

```bash
npm install
```

2. Rode em desenvolvimento:

```bash
npm run dev
```

3. Criar build de produção:

```bash
npm run build
```

4. Visualizar build localmente:

```bash
npm run preview
```

5. Rodar lint:

```bash
npm run lint
```
---

## 📁 Estrutura do projeto (resumo)

- `public/` — assets públicos (ex.: `assets/dice-box`)
- `src/` — código-fonte
  - `components/` — UI e painéis (combat, dice, spells, ui)
  - `assets/` — assets e temas de dados
  - `dice/` — integração e lógica do `dice-box` e `rollService`
  - `store/` — stores do Zustand (`characterStore`, `rollHistoryStore`)
  - `pages/` — páginas como `CharacterSheet.tsx`

---

## ✨ Dicas de desenvolvimento

- Para adicionar/alterar temas de dados, edite as pastas em `public/assets/dice-box/themes` e `src/assets/dice-box/themes`.
- Arquivos de configuração de tema (ex.: `theme.config.json`) controlam aparência e comportamento dos dados.
- Ao mudar tipos TypeScript ou configurações de build, rode `npm run build` para validar `tsc`.

---