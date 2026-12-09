# ts-grpc-sample

Exemplo prático de comunicação **gRPC** usando **NestJS** e **TypeScript**, demonstrando chamadas **Unary**, **Server Streaming**, **Bidirectional Streaming** e tratamento de erros gRPC.

## Arquitetura

O projeto contém duas aplicações NestJS que compartilham o mesmo contrato Protocol Buffers (`proto/product.proto`):

```text
Cliente HTTP (curl / browser)
        │  REST (http://127.0.0.1:3000)
        ▼
  ClientModule (Gateway NestJS)
        │  gRPC (127.0.0.1:50051)
        ▼
  ServerModule (Microsserviço gRPC NestJS)
```

* **Servidor gRPC (`src/server`)**: Microsserviço NestJS configurado com `Transport.GRPC`, responsável por implementar o `ProductService` com um catálogo de produtos em memória.
* **Cliente HTTP / Gateway (`src/client`)**: Aplicação NestJS que expõe endpoints REST e consome o servidor gRPC usando `ClientsModule` e `ClientGrpc`.

### RPCs implementados (`proto/product.proto`)

| RPC | Serviço | Tipo | Descrição |
| --- | --- | --- | --- |
| `FindOne` | `ProductService` | Unary | Busca um produto pelo `id` (retorna `NOT_FOUND` caso não exista). |
| `CreateProduct` | `ProductService` | Unary | Cria um novo produto e retorna o registro criado. |
| `FindAll` | `ProductService` | Server Streaming | Envia todos os produtos cadastrados em um fluxo (`stream Product`). |
| `Chat` | `ChatService` | Bidirectional Streaming | Cliente e servidor trocam mensagens continuamente (`stream ChatMessage`). |

## Estrutura do projeto

```text
.
├── proto/
│   └── product.proto                    # Contrato Protocol Buffers
├── src/
│   ├── common/
│   │   ├── grpc.options.ts              # Configuração gRPC compartilhada
│   │   └── interfaces/
│   │       ├── product.interface.ts     # Interfaces do ProductService
│   │       └── chat.interface.ts        # Interfaces do ChatService
│   ├── server/
│   │   ├── main.ts                      # Bootstrap do microsserviço gRPC
│   │   ├── server.module.ts
│   │   ├── product.controller.ts        # Handlers @GrpcMethod
│   │   ├── chat.controller.ts           # Handler @GrpcStreamMethod (Bidirectional)
│   │   └── product.service.ts           # Repositório em memória
│   ├── client/
│   │   ├── main.ts                      # Bootstrap do gateway HTTP
│   │   ├── client.module.ts             # Registro do ClientsModule (gRPC)
│   │   └── product-client.controller.ts # Endpoints REST que chamam o gRPC
│   └── verify.ts                        # Script de verificação ponta a ponta
├── package.json
└── tsconfig.json
```

## Pré-requisitos

* Node.js 20+
* npm

## Instalação

```bash
npm install
```

## Como executar

### 1. Verificação automatizada (ponta a ponta)

Sobe o servidor gRPC e o contexto do cliente, testa `FindOne`, `CreateProduct`, `FindAll` (stream) e o erro `NOT_FOUND`, e encerra tudo ao final:

```bash
npm run test:grpc
```

### 2. Executando servidor e cliente separadamente

Abra dois terminais:

```bash
# Terminal 1 — Servidor gRPC (127.0.0.1:50051)
npm run start:server
```

```bash
# Terminal 2 — Cliente HTTP / Gateway (http://127.0.0.1:3000)
npm run start:client
```

### 3. Build de produção

```bash
npm run build
npm run start:server:prod
npm run start:client:prod
```

## Testando os endpoints HTTP

Com o servidor e o cliente rodando, você pode testar via `curl`:

**Listar todos os produtos** (aciona o Server Streaming `FindAll`):
```bash
curl http://127.0.0.1:3000/products
```

**Buscar produto por ID** (aciona o Unary `FindOne`):
```bash
curl http://127.0.0.1:3000/products/1
```

**Testar erro `404` / gRPC `NOT_FOUND`**:
```bash
curl -i http://127.0.0.1:3000/products/999
```

**Criar um novo produto** (aciona o Unary `CreateProduct`):
```bash
curl -X POST http://127.0.0.1:3000/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Headset","price":299.9}'
```

## Variáveis de ambiente

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `GRPC_URL` | `127.0.0.1:50051` | Endereço onde o servidor gRPC escuta e o cliente se conecta. |
| `PORT` | `3000` | Porta HTTP do gateway cliente. |
