# Event-Driven API

API de pedidos construída com [NestJS](https://nestjs.com) para demonstrar **arquitetura orientada a eventos**: ao criar um pedido, o módulo de pedidos apenas publica um evento, e estoque, notificações e auditoria reagem a ele sem que um conheça o outro.

![NestJS](https://img.shields.io/badge/NestJS-12-E0234E?logo=nestjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Vitest](https://img.shields.io/badge/tests-Vitest-6E9F18?logo=vitest&logoColor=white)

## Como funciona

```mermaid
flowchart LR
    C([Cliente]) -->|POST /orders| O[OrdersService]
    O -->|order.created| E{{EventEmitter2}}
    E -->|order.created| I[InventoryListener<br/>reserva de estoque]
    E -->|order.created| N[NotificationsListener<br/>e-mail de confirmação]
    E -->|order.*| A[AuditListener<br/>trilha de auditoria]
```

| Listener | Escuta | Responsabilidade |
| --- | --- | --- |
| `InventoryListener` | `order.created` | Reserva o estoque de cada item |
| `NotificationsListener` | `order.created` | Enfileira o e-mail de confirmação |
| `AuditListener` | `order.*` | Registra qualquer evento de pedido de um nível |

A reserva de estoque e o envio de e-mail são **simulados** por logs.

O `AuditListener` usa um curinga, o que exige `wildcard: true` no `EventEmitterModule.forRoot()`.

## Tecnologias

- [NestJS 12](https://docs.nestjs.com) (ESM) e TypeScript
- [`@nestjs/event-emitter`](https://docs.nestjs.com/application/events) para os eventos internos
- `class-validator` e `class-transformer` para validar as requisições
- [`@nestjs/config`](https://docs.nestjs.com/application/configuration) para variáveis de ambiente
- [NestJS Observe](https://observe.nestjs.com) para traces, logs e métricas (opcional)
- Vitest e Supertest para os testes

## Começando

### Pré-requisitos

- [Node.js](https://nodejs.org) 20.19+ ou 22.12+
- [Bun](https://bun.sh) para instalar as dependências

### Instalação

```bash
git clone https://github.com/joaooncode/Event-Driven-API.git
cd Event-Driven-API
bun install
```

### Execução

```bash
bun run start:dev    # desenvolvimento, com reload automático
bun run build        # compila para dist/
bun run start:prod   # executa o build
```

A API sobe em `http://localhost:3000`.

### Variáveis de ambiente

Crie um arquivo `.env` na raiz. Todas são opcionais.

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `PORT` | `3000` | Porta HTTP |
| `OBSERVE_APP_KEY` | — | Chave do NestJS Observe |
| `OBSERVE_APP_SECRET` | — | Segredo do NestJS Observe |

Para conectar o Observe, rode `npx @nestjs/observe link`, que grava as chaves no `.env`. Sem elas, nenhuma telemetria é enviada.

## API

| Método | Rota | Descrição |
| --- | --- | --- |
| `POST` | `/orders` | Cria um pedido e publica `order.created` |
| `GET` | `/orders` | Lista os pedidos |
| `GET` | `/orders/:orderId` | Busca um pedido (`404` se não existir) |

### Criando um pedido

```bash
curl -X POST http://localhost:3000/orders \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "3f8b1c9e-2a4d-4e7b-9c1a-5d6f7a8b9c0d",
    "items": [
      {
        "productId": "a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d",
        "quantity": 2,
        "unitPrice": 49.9
      }
    ]
  }'
```

Resposta (`201 Created`):

```json
{
  "orderId": "b8292afc-aa0e-4694-a16d-66dc2409a6d8",
  "userId": "3f8b1c9e-2a4d-4e7b-9c1a-5d6f7a8b9c0d",
  "items": [
    {
      "productId": "a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d",
      "quantity": 2,
      "unitPrice": 49.9
    }
  ],
  "total": 99.8,
  "status": "pending",
  "createdAt": "2026-12-20T01:15:28.421Z"
}
```

No terminal, os três listeners reagem ao mesmo evento (saída resumida):

```text
[OrdersService] Order b8292afc-... created for user 3f8b1c9e-...
[InventoryListener] Reserving stock for order b8292afc-... (1 item(s))
[NotificationsListener] Sending confirmation email for order b8292afc-... to user 3f8b1c9e-...
[AuditListener] Audit entry recorded: Order b8292afc-... - total $99.80 - 1 item(s)
```

`userId` e `productId` devem ser UUIDs, e `quantity` e `unitPrice`, números positivos. Campos não previstos são rejeitados com `400`.

## Estrutura do projeto

```text
src/
├── orders/           # controller, service, DTOs, entidade e eventos
├── inventory/        # listener de estoque
├── notifications/    # listener de notificações
├── audit/            # listener de auditoria
├── app.module.ts     # módulo raiz
└── main.ts           # bootstrap e validação global
test/                 # testes e2e
```

## Testes

```bash
bun run test         # unitários
bun run test:e2e     # ponta a ponta
bun run test:cov     # cobertura
bun run lint         # análise estática
```

## Limitações atuais

- Pedidos e registros de auditoria ficam **em memória** e se perdem ao reiniciar.
- Os eventos são processados dentro da própria aplicação, sem fila, persistência nem novas tentativas.
- O status do pedido permanece `pending`.

## Próximos passos

- [ ] Persistir pedidos em um banco de dados
- [ ] Processar eventos em filas com BullMQ e Redis (dependências já instaladas, ainda não usadas)
- [ ] Atualizar o status do pedido conforme o resultado da reserva de estoque
- [ ] Ampliar a cobertura de testes dos listeners
