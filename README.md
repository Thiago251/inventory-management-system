# Inventory Control System

Sistema de controle de estoque de matérias-primas para otimização da produção industrial.

## Sobre o Projeto

Este sistema permite gerenciar produtos, matérias-primas e suas associações, além de calcular automaticamente quais produtos podem ser fabricados com base no estoque disponível, priorizando os de maior valor.

## Tecnologias Utilizadas

- **Frontend:** React 19 + Next.js 16
- **Linguagem:** TypeScript
- **Estilização:** Tailwind CSS
- **Componentes:** shadcn/ui
- **Validação:** Zod

## Funcionalidades

### Produtos (RF001)
- Cadastro, edição e exclusão de produtos
- Campos: código, nome, valor
- Código único por produto

### Matérias-Primas (RF002)
- Cadastro, edição e exclusão de matérias-primas
- Campos: código, nome, quantidade em estoque
- Código único por matéria-prima

### Associação Produto-Matéria-Prima (RF003)
- Vincular matérias-primas aos produtos
- Definir quantidade necessária de cada matéria-prima
- Um produto pode ter múltiplas matérias-primas

### Sugestão de Produção (RF004)
- Cálculo automático de produtos fabricáveis
- Priorização por maior valor
- Considera estoque disponível de matérias-primas

## Estrutura do Projeto

```
├── app/
│   ├── api/
│   │   ├── products/
│   │   │   ├── route.ts          # GET, POST produtos
│   │   │   └── [id]/route.ts     # GET, PUT, DELETE produto
│   │   ├── raw-materials/
│   │   │   ├── route.ts          # GET, POST matérias-primas
│   │   │   └── [id]/route.ts     # GET, PUT, DELETE matéria-prima
│   │   ├── product-materials/
│   │   │   └── route.ts          # Associações produto-matéria
│   │   └── production-suggestions/
│   │       └── route.ts          # Cálculo de sugestões
│   ├── products/
│   │   └── page.tsx              # Tela de produtos
│   ├── raw-materials/
│   │   └── page.tsx              # Tela de matérias-primas
│   ├── production/
│   │   └── page.tsx              # Tela de sugestões
│   ├── layout.tsx
│   ├── globals.css
│   └── page.tsx                  # Dashboard
├── components/
│   └── header.tsx                # Navegação
├── lib/
│   ├── types.ts                  # Tipos TypeScript
│   ├── db.ts                     # Banco em memória (mock)
│   └── utils.ts
└── README.md
```

## Endpoints da API

### Produtos
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/products` | Lista todos os produtos |
| POST | `/api/products` | Cria um novo produto |
| GET | `/api/products/:id` | Busca produto por ID |
| PUT | `/api/products/:id` | Atualiza produto |
| DELETE | `/api/products/:id` | Remove produto |

### Matérias-Primas
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/raw-materials` | Lista todas as matérias-primas |
| POST | `/api/raw-materials` | Cria uma nova matéria-prima |
| GET | `/api/raw-materials/:id` | Busca matéria-prima por ID |
| PUT | `/api/raw-materials/:id` | Atualiza matéria-prima |
| DELETE | `/api/raw-materials/:id` | Remove matéria-prima |

### Associações
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/product-materials` | Lista associações |
| POST | `/api/product-materials` | Cria associação |
| PUT | `/api/product-materials` | Atualiza associação |
| DELETE | `/api/product-materials` | Remove associação |

### Sugestões de Produção
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/production-suggestions` | Calcula produtos fabricáveis |

## Como Executar

### Pré-requisitos
- Node.js 18+
- npm ou yarn

### Instalação

```bash
# Clone o repositório
git clone https://github.com/seu-usuario/inventory-control-system.git

# Acesse a pasta do projeto
cd inventory-control-system

# Instale as dependências
npm install

# Execute o projeto
npm run dev
```

O sistema estará disponível em `http://localhost:3000`

## Requisitos Não-Funcionais Atendidos

- **RNF001:** Desenvolvimento em inglês
- **RNF002:** Frontend web
- **RNF003:** Interface responsiva
- **RNF006:** Documentação no GitHub
- **RNF007:** Utilização do Git com commits semânticos

## Observações

Este projeto utiliza um banco de dados em memória para demonstração. Para uso em produção, recomenda-se:

1. Substituir `lib/db.ts` por uma conexão real com PostgreSQL ou outro banco
2. Implementar autenticação e autorização
3. Adicionar testes unitários e de integração

## Licença

Este projeto foi desenvolvido como parte de um teste técnico.

## Autor

Desenvolvido com Next.js e React.
