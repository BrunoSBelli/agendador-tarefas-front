# Agendador de Tarefas: Front-end

Aplicação web para **cadastro de usuários, login e gerenciamento de tarefas**, feita em Angular. O front consome o **BFF** (Backend For Frontend) do projeto, que por sua vez conversa com os microsserviços de usuário, tarefas e notificação.

![Tela inicial](docs/home.png)

## Sumário

- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Arquitetura](#arquitetura)
- [Como rodar](#como-rodar)
- [Scripts disponíveis](#scripts-disponíveis)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Decisões técnicas](#decisões-técnicas)
- [Melhorias futuras](#melhorias-futuras)
- [Repositórios relacionados](#repositórios-relacionados)

## Funcionalidades

- [x] Página inicial com apresentação do sistema
- [x] Cadastro de usuário, com validação de formulário
- [x] Login com autenticação por token JWT
- [x] Menu superior que muda conforme o usuário está logado ou não
- [x] Tela de tarefas do usuário (`/tasks`)
- [x] Cadastro de tarefa em janela modal (nome, data, hora e descrição)
- [x] Edição de tarefa
- [ ] Testes unitários (em andamento)

## Tecnologias

| Tecnologia | Versão | Uso |
|---|---|---|
| [Angular](https://angular.dev) | 22 | Framework principal |
| [Angular Material](https://material.angular.dev) | 22 | Componentes de interface (botões, formulários, menu, diálogos) |
| TypeScript | 6 | Linguagem |
| RxJS | 7.8 | Requisições HTTP e fluxos assíncronos |
| `@auth0/angular-jwt` | 5.2 | Suporte ao token JWT nas requisições |
| SCSS | | Estilos dos componentes |
| Vitest + jsdom | 5 / 31 | Ambiente de testes (`ng test`) |
| Prettier | 3.8 | Formatação do código |

## Arquitetura

O front **não** fala diretamente com os microsserviços. Toda requisição passa pelo BFF, que centraliza a comunicação:

```mermaid
flowchart LR
    A["Angular<br/>:4200"] --> B["BFF<br/>:8083"]
    B --> C["usuario<br/>:8080"]
    B --> D["agendador-tarefas<br/>:8081"]
    B --> E["notificacao<br/>:8082"]
```

## Como rodar

### Pré-requisitos

- [Node.js](https://nodejs.org) em uma versão compatível com o Angular 22 (confira com `ng version` após instalar)
- npm (o projeto usa o npm como gerenciador de pacotes)
- O **BFF e os microsserviços em execução**, pois o front depende da API para cadastro, login e tarefas. Veja o README do repositório do BFF para subir tudo com Docker.

### Passo a passo

```bash
# 1. Clone o repositório
git clone https://github.com/BrunoSBelli/agendador-tarefas-front.git
cd agendador-tarefas-front

# 2. Instale as dependências
npm install

# 3. Inicie o servidor de desenvolvimento
npm start
```

Acesse **http://localhost:4200**. A aplicação recarrega automaticamente quando você altera um arquivo.

### Conexão com o back-end

O front espera encontrar o BFF em `http://localhost:8083`. A URL da API fica definida nos serviços em `src/app/services` (propriedade `apiUrl`). Se o BFF estiver em outro endereço, altere ali.

## Scripts disponíveis

| Comando | O que faz |
|---|---|
| `npm start` | Sobe o servidor de desenvolvimento (`ng serve`) |
| `npm run build` | Gera o build de produção em `dist/` |
| `npm run watch` | Build em modo de desenvolvimento, recompilando a cada alteração |
| `npm test` | Executa os testes (`ng test`, com Vitest) |

## Estrutura do projeto

```
src/
├── app/
│   ├── core/        # Peças centrais da aplicação (ex.: estado da rota atual)
│   ├── pages/       # Telas: home, login, register e tarefas
│   ├── services/    # Comunicação com a API e autenticação (auth, user)
│   └── shared/      # Componentes reutilizáveis (menu superior, modal de formulário)
├── assets/          # Imagens e logo
└── styles.scss      # Estilos globais
```

## Decisões técnicas

- **Aplicação *zoneless*:** o projeto não usa `zone.js`. Por isso, quando uma variável comum é alterada dentro de um `subscribe`, a tela só atualiza se o Angular for avisado. Nesses casos uso `ChangeDetectorRef.markForCheck()` (por exemplo, no estado de carregamento do botão de login e cadastro).
- **Novo control flow do Angular:** os templates usam `@if` no lugar do antigo `*ngIf`.
- **Injeção de dependências com `inject()`:** serviços e componentes recebem suas dependências pela função `inject()`, e serviços como o `RouterState` usam o decorator `@Service()` do Angular 22.
- **Estado de login centralizado em um serviço:** o menu superior apenas lê o estado do serviço de autenticação, sem manter uma cópia própria.
- **Formulários reativos** com Angular Material e validação de campos obrigatórios.
- **Dados sensíveis:** o token fica no `localStorage` apenas para fins de estudo. Em produção, o recomendado é cookie `HttpOnly` definido pelo back-end.

## Melhorias futuras

- [ ] Migrar variáveis de estado (como `isLoading`) para `signal`
- [ ] Trocar o `@auth0/angular-jwt` por um interceptor HTTP funcional (`withInterceptors`)
- [ ] Tratar erro `401` (token expirado) redirecionando para o login
- [ ] Exibir mensagens de erro na tela, no lugar do `console.error`
- [ ] Criar o componente de rodapé e movê-lo para o `app.html`
- [ ] Tema escuro
- [ ] Escrever testes unitários dos serviços e componentes

## Repositórios relacionados

- **BFF (Spring Boot):**[README do agendador_de_tarefas](https://github.com/BrunoSBelli/bff-agendador-tarefas) |
- **Serviço de usuário:** [README do usuario](https://github.com/BrunoSBelli/usuario) |
- **Serviço de tarefas:**  [README do agendador_de_tarefas](https://github.com/BrunoSBelli/agendador_de_tarefas) |
- **Serviço de notificação:** [README da notificacao](https://github.com/BrunoSBelli/notificacao) |

## Autor

**Bruno Belli**: [GitHub](https://github.com/BrunoSBelli)
