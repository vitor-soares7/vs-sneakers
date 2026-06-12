# 👟 VS Sneakers — E-commerce de Tênis (local) + Automação E2E/API + CI

Projeto de **portfólio QA/SDET**: uma loja de tênis que roda **100% local** (sem deploy, sem
banco de dados, sem internet em runtime), acompanhada de uma **suíte de testes automatizados**
(E2E de interface + testes de API) em **Playwright** e um **pipeline de CI no GitHub Actions**.

A regra de negócio central é a **grade de tamanhos com estoque por tamanho**: não é possível
comprar sem escolher um tamanho, tamanhos esgotados ficam indisponíveis e a quantidade nunca
ultrapassa o estoque daquele tamanho — validado tanto na **UI** quanto na **API**.

---

## 🧱 Stack

| Camada    | Tecnologia                                             | Porta |
| --------- | ------------------------------------------------------ | ----- |
| Backend   | Node.js + Express 4 (JavaScript), CORS                 | 3001  |
| Frontend  | React 18 + Vite + TypeScript + React Router v6         | 5173  |
| Testes    | Playwright (TypeScript) — E2E e API no mesmo runner    | —     |
| CI/CD     | GitHub Actions                                         | —     |
| Dev tool  | `concurrently` (sobe backend + frontend juntos)        | —     |

- **Sem banco de dados:** o catálogo vem de um seed JSON (`server/seed/products.json`) carregado
  em memória no boot. Os pedidos ficam em um array em memória (somem ao reiniciar).
- **Sem login e sem gateway de pagamento:** o pagamento é simulado e sempre "aprova".

---

## 🚀 Como rodar localmente

Pré-requisitos: **Node.js 20+** e **npm**.

```bash
# 1. Instalar dependências
npm install

# 2. Subir backend (3001) + frontend (5173) com um único comando
npm run dev

# 3. Abrir a loja no navegador
#    http://localhost:5173
```

A API fica disponível em `http://localhost:3001` e o frontend faz proxy de `/api` para ela.

### Scripts disponíveis

| Comando             | O que faz                                              |
| ------------------- | ------------------------------------------------------ |
| `npm run dev`       | Sobe backend **e** frontend juntos (`concurrently`)    |
| `npm run dev:server`| Sobe apenas a API Express (porta 3001)                 |
| `npm run dev:web`   | Sobe apenas o frontend Vite (porta 5173)               |
| `npm run build:web` | Gera o build de produção do frontend                   |
| `npm run test:e2e`  | Roda a suíte Playwright (E2E + API)                    |
| `npm run report`    | Abre o relatório HTML do último run de testes          |

---

## 🧪 Como rodar os testes

O Playwright sobe a aplicação sozinho (via `webServer` → `npm run dev`), então **não** é preciso
ter o `npm run dev` rodando em outro terminal.

```bash
# Primeira vez: instalar o browser usado nos testes
npx playwright install chromium

# Rodar E2E + API
npm run test:e2e

# Ver o relatório HTML
npm run report
```

Para rodar só um conjunto:

```bash
npm run test:e2e -- --project=e2e   # somente interface
npm run test:e2e -- --project=api   # somente API
```

---

## ✅ Cenários de teste cobertos

### E2E (interface) — `e2e/tests/e2e`

| ID      | Cenário                                                                              |
| ------- | ------------------------------------------------------------------------------------ |
| E2E-01  | Catálogo renderiza todos os produtos do seed                                         |
| E2E-02  | Página de produto mostra o seletor de tamanhos; tamanho esgotado aparece desabilitado|
| E2E-03  | Adicionar ao carrinho **com tamanho** incrementa o contador e exibe o item/tamanho   |
| E2E-04  | Alterar a quantidade recalcula o subtotal                                            |
| E2E-05  | Remover item atualiza o carrinho e zera o contador                                   |
| E2E-06  | Cupom `PRIMEIRA10` aplica 10%; cupom `EXPIRADO` mostra erro                           |
| E2E-07  | Checkout com nome vazio / e-mail inválido / CEP inválido bloqueia e exibe os erros   |
| E2E-08  | **Fluxo feliz:** tamanho → carrinho → checkout válido → confirmação com nº do pedido |
| E2E-09  | Tentar adicionar **sem tamanho** mantém o botão bloqueado e mostra `size-required-error` |
| E2E-10  | Tamanho **esgotado** não é selecionável; quantidade acima do estoque mostra `stock-error` |

### API (contrato) — `e2e/tests/api`

| ID      | Cenário                                                                              |
| ------- | ------------------------------------------------------------------------------------ |
| API-01  | `GET /api/products` → 200, array não vazio, cada item com grade `sizes`              |
| API-02  | `GET /api/products/:id` válido → 200; inexistente → 404                              |
| API-03  | `POST /api/coupons/validate` → `PRIMEIRA10` válido (10%); `EXPIRADO` inválido        |
| API-04  | `POST /api/orders` válido → 201 com `orderId` e `total` (com desconto aplicado)      |
| API-05  | `POST /api/orders` com cliente inválido → 400 `INVALID_CUSTOMER`                     |
| API-06  | `POST /api/orders` **sem `size`** → 400 `SIZE_REQUIRED`                              |
| API-07  | `size` inexistente → 422 `INVALID_SIZE`; estoque insuficiente → 422 `INSUFFICIENT_STOCK` |

A automação usa **Page Objects** (`e2e/pages/`), uma **fixture** que injeta as páginas
(`e2e/fixtures/pages.ts`) e **massa de dados** centralizada (`e2e/data/testData.ts`). Todos os
elementos interativos expõem `data-testid` estáveis e os testes usam `getByTestId`.

---

## 📐 Regra de negócio — tamanho obrigatório + estoque por tamanho

Cada produto tem uma grade de tamanhos, e **cada tamanho tem seu próprio estoque**:

```json
{
  "id": "snk-001",
  "name": "Tênis Runner X",
  "price": 399.90,
  "sizes": [
    { "size": 38, "stock": 3 },
    { "size": 39, "stock": 0 },   // esgotado
    { "size": 40, "stock": 5 },
    { "size": 41, "stock": 2 },
    { "size": 42, "stock": 0 }    // esgotado
  ]
}
```

O `POST /api/orders` valida **nesta ordem**:

1. **Cliente** (`name`, `email`, `cep` de 8 dígitos) inválido → `400 INVALID_CUSTOMER` + `fields`.
2. **Itens** vazios ou `productId` inexistente → `400 INVALID_ITEMS`.
3. **Tamanho obrigatório** — item sem `size` → `400 SIZE_REQUIRED`.
4. **Tamanho válido** — `size` fora da grade → `422 INVALID_SIZE`.
5. **Estoque por tamanho** — `quantity` acima do estoque (inclui estoque 0) → `422 INSUFFICIENT_STOCK`.
6. **Sucesso** → `201` com `orderId` sequencial (`ORD-0001`) e `total` (subtotal − desconto do cupom).

No **frontend**, essa mesma regra é refletida:

- O seletor de tamanho desabilita tamanhos esgotados (`aria-disabled` / `data-disabled`).
- O botão **Adicionar ao carrinho** fica bloqueado até um tamanho disponível ser escolhido; tentar
  adicionar sem tamanho exibe **"Selecione um tamanho"**.
- A quantidade nunca passa do estoque do tamanho; ao tentar, exibe **"Estoque insuficiente para este tamanho"**.

---

## 🗂️ Estrutura do projeto

```
.
├─ server/                  # Backend Express
│  ├─ index.js              # app + rotas
│  ├─ rules.js              # regras de negócio (validação de pedido/cupom)
│  └─ seed/products.json    # catálogo seed (8 sneakers com grade de tamanhos)
├─ web/                     # Frontend React + Vite + TS
│  ├─ index.html
│  ├─ public/images/        # fotos reais dos tênis (servidas localmente)
│  └─ src/
│     ├─ pages/             # Catalog, Product, Cart, Checkout, Confirmation
│     ├─ components/        # ProductCard, SizeSelector
│     ├─ cart/CartContext.tsx
│     ├─ api.ts, types.ts, format.ts, App.tsx, main.tsx
├─ e2e/                     # Suíte Playwright
│  ├─ tests/e2e/            # specs de interface (E2E-01..10)
│  ├─ tests/api/            # specs de API (API-01..07)
│  ├─ pages/                # Page Objects (POM)
│  ├─ fixtures/             # fixture que injeta as páginas
│  └─ data/                 # massa de dados de teste
├─ .github/workflows/ci.yml # pipeline de CI
├─ playwright.config.ts
├─ vite.config.ts
└─ package.json
```

---

## 🔁 CI/CD

O workflow `.github/workflows/ci.yml` roda em todo **push** e **pull request**:

1. `npm ci`
2. `npx playwright install --with-deps`
3. `npm run build:web`
4. `npm run test:e2e` (o Playwright sobe a aplicação automaticamente)
5. Publica o **`playwright-report`** como artifact (disponível mesmo se algo falhar).

---

## 🖼️ Imagens

As fotos dos tênis ficam em `web/public/images/` e são servidas **localmente** pela aplicação —
nenhuma chamada externa em runtime. As imagens são do **[Unsplash](https://unsplash.com)**
(licença livre, uso permitido inclusive comercial, sem atribuição obrigatória).
