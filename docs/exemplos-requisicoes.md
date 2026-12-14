# Exemplos reais de requisições válidas

Capturados em 2026-12-13T20:57:16-03:00 contra a API recém-iniciada (`node src/server.js`), em ritmo baixo (~1 requisição/s), com `curl`. Os corpos foram copiados da resposta real; tokens JWT foram encurtados.

### Health check (setup)

```bash
curl -X GET 'http://localhost:3000/status'
```

Resposta: **HTTP 200** em 1.5 ms

```json
{
  "status": "ok",
  "execution": "local",
  "timestamp": "2026-12-13T23:57:16.637Z"
}
```

### Cadastro com e-mail único

```bash
curl -X POST 'http://localhost:3000/auth/register' -H 'Content-Type: application/json' -d '{"name": "Ana Souza", "email": "k6.exemplo.1797206236@k6.perf.test", "password": "Senha@123"}'
```

Resposta: **HTTP 201** em 22.0 ms

```json
{
  "user": {
    "id": 101,
    "name": "Ana Souza",
    "email": "k6.exemplo.1797206236@k6.perf.test"
  }
}
```

### Login

```bash
curl -X POST 'http://localhost:3000/auth/login' -H 'Content-Type: application/json' -d '{"email": "k6.exemplo.1797206236@k6.perf.test", "password": "Senha@123"}'
```

Resposta: **HTTP 200** em 19.9 ms

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5…",
  "user": {
    "id": 101,
    "name": "Ana Souza",
    "email": "k6.exemplo.1797206236@k6.perf.test"
  }
}
```

### Usuário do token

```bash
curl -X GET 'http://localhost:3000/auth/me' -H 'Authorization: Bearer <JWT>'
```

Resposta: **HTTP 200** em 3.0 ms

```json
{
  "user": {
    "id": 101,
    "name": "Ana Souza",
    "email": "k6.exemplo.1797206236@k6.perf.test"
  }
}
```

### Perfil

```bash
curl -X GET 'http://localhost:3000/users/me' -H 'Authorization: Bearer <JWT>'
```

Resposta: **HTTP 200** em 2.2 ms

```json
{
  "id": 101,
  "name": "Ana Souza",
  "email": "k6.exemplo.1797206236@k6.perf.test"
}
```

### Categorias

```bash
curl -X GET 'http://localhost:3000/categories'
```

Resposta: **HTTP 200** em 1.4 ms

```json
{
  "items": [
    {
      "id": 1,
      "name": "Electronics"
    },
    {
      "id": 2,
      "name": "Computers"
    },
    "… (+48 itens)"
  ]
}
```

### Produtos por categoria (ID de /categories) e faixa de preço

```bash
curl -X GET 'http://localhost:3000/products?category=4&maxPrice=2000&page=1&limit=5'
```

Resposta: **HTTP 200** em 53.3 ms

```json
{
  "items": [
    {
      "id": 4,
      "name": "Gaming Keyboard 1",
      "description": "Produto de qualidade da categoria Gaming",
      "categoryId": 4,
      "price": 162.19,
      "stock": 23,
      "createdAt": "2026-12-13T23:54:16.146Z"
    },
    {
      "id": 154,
      "name": "Gaming Keyboard 16",
      "description": "Produto de qualidade da categoria Gaming",
      "categoryId": 4,
      "price": 162.19,
      "stock": 173,
      "createdAt": "2026-12-13T21:24:16.146Z"
    },
    "… (+3 itens)"
  ],
  "page": 1,
  "limit": 5,
  "total": 34,
  "totalPages": 7
}
```

### Busca por termo da massa DDT

```bash
curl -X GET 'http://localhost:3000/search/products?q=notebook&category=Electronics&page=2&limit=3'
```

Resposta: **HTTP 200** em 53.7 ms

```json
{
  "items": [
    {
      "id": 151,
      "name": "Notebook Pro 15 16",
      "description": "Produto de qualidade da categoria Electronics",
      "categoryId": 1,
      "price": 49.9,
      "stock": 170,
      "createdAt": "2026-12-13T21:27:16.146Z"
    },
    {
      "id": 201,
      "name": "Notebook Pro 15 21",
      "description": "Produto de qualidade da categoria Electronics",
      "categoryId": 1,
      "price": 1921.4,
      "stock": 20,
      "createdAt": "2026-12-13T20:37:16.146Z"
    },
    "… (+1 itens)"
  ],
  "page": 2,
  "limit": 3,
  "total": 100,
  "totalPages": 34
}
```

### Detalhe do produto (ID reaproveitado da busca)

```bash
curl -X GET 'http://localhost:3000/products/151'
```

Resposta: **HTTP 200** em 2.0 ms

```json
{
  "id": 151,
  "name": "Notebook Pro 15 16",
  "description": "Produto de qualidade da categoria Electronics",
  "categoryId": 1,
  "price": 49.9,
  "stock": 170,
  "createdAt": "2026-12-13T21:27:16.146Z"
}
```

### Estoque do produto

```bash
curl -X GET 'http://localhost:3000/products/151/stock'
```

Resposta: **HTTP 200** em 1.7 ms

```json
{
  "productId": 151,
  "stock": 170
}
```

### Adicionar ao carrinho (quantidade 1)

```bash
curl -X POST 'http://localhost:3000/cart/items' -H 'Authorization: Bearer <JWT>' -H 'Content-Type: application/json' -d '{"productId": 151, "quantity": 1}'
```

Resposta: **HTTP 201** em 2.0 ms

```json
{
  "items": [
    {
      "productId": 151,
      "quantity": 1
    }
  ]
}
```

### Carrinho do usuário

```bash
curl -X GET 'http://localhost:3000/cart' -H 'Authorization: Bearer <JWT>'
```

Resposta: **HTTP 200** em 1.6 ms

```json
{
  "items": [
    {
      "productId": 151,
      "quantity": 1
    }
  ]
}
```

### Criar pedido

```bash
curl -X POST 'http://localhost:3000/orders' -H 'Authorization: Bearer <JWT>'
```

Resposta: **HTTP 201** em 52.5 ms

```json
{
  "id": 2,
  "userId": 101,
  "items": [
    {
      "productId": 151,
      "name": "Notebook Pro 15 16",
      "quantity": 1,
      "unitPrice": 49.9
    }
  ],
  "total": 49.9,
  "status": "PENDING",
  "createdAt": "2026-12-13T23:57:31.331Z"
}
```

### Consultar pedido (ID reaproveitado do POST /orders)

```bash
curl -X GET 'http://localhost:3000/orders/2' -H 'Authorization: Bearer <JWT>'
```

Resposta: **HTTP 200** em 1.6 ms

```json
{
  "id": 2,
  "userId": 101,
  "items": [
    {
      "productId": 151,
      "name": "Notebook Pro 15 16",
      "quantity": 1,
      "unitPrice": 49.9
    }
  ],
  "total": 49.9,
  "status": "PENDING",
  "createdAt": "2026-12-13T23:57:31.331Z"
}
```

### Histórico de pedidos

```bash
curl -X GET 'http://localhost:3000/orders' -H 'Authorization: Bearer <JWT>'
```

Resposta: **HTTP 200** em 52.1 ms

```json
{
  "items": [
    {
      "id": 2,
      "userId": 101,
      "items": [
        {
          "productId": 151,
          "name": "Notebook Pro 15 16",
          "quantity": 1,
          "unitPrice": 49.9
        }
      ],
      "total": 49.9,
      "status": "PENDING",
      "createdAt": "2026-12-13T23:57:31.331Z"
    }
  ]
}
```

### Adicionar item para a jornada de abandono

```bash
curl -X POST 'http://localhost:3000/cart/items' -H 'Authorization: Bearer <JWT>' -H 'Content-Type: application/json' -d '{"productId": 4, "quantity": 1}'
```

Resposta: **HTTP 201** em 2.0 ms

```json
{
  "items": [
    {
      "productId": 4,
      "quantity": 1
    }
  ]
}
```

### Esvaziar carrinho (abandono)

```bash
curl -X DELETE 'http://localhost:3000/cart' -H 'Authorization: Bearer <JWT>'
```

Resposta: **HTTP 204** em 2.3 ms
