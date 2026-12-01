<p align="center">
  <img src="docs/img/banner.svg" width="100%" alt="Gestão de TCCs: front-end do Sistema de Gestão de Trabalhos de Conclusão de Curso">
</p>

<div align="center">

![Vue 3](https://img.shields.io/badge/Vue_3-14213d?style=for-the-badge&logo=vuedotjs&logoColor=e8a33d)
![Vite](https://img.shields.io/badge/Vite-2a4a8a?style=for-the-badge&logo=vite&logoColor=e8a33d)
![Vue Router](https://img.shields.io/badge/Vue_Router-14213d?style=for-the-badge&logo=vuedotjs&logoColor=e8a33d)
![Axios](https://img.shields.io/badge/Axios-2a4a8a?style=for-the-badge&logo=axios&logoColor=e8a33d)
![Licença MIT](https://img.shields.io/badge/Licença-MIT-e8a33d?style=for-the-badge)
![UFLA](https://img.shields.io/badge/UFLA-GAC116-2d6a4f?style=for-the-badge)

<br>

[Sobre](#sobre-o-projeto) ·
[Funcionalidades](#funcionalidades) ·
[Tecnologias](#tecnologias) ·
[Como rodar](#como-rodar) ·
[Estrutura](#estrutura-do-projeto) ·
[Equipe](#equipe)

</div>

<br>

<p align="center"><img src="docs/img/divisor.svg" width="100%" height="8" alt=""></p>

## Sobre o projeto

O **Gestão de TCCs** permite acompanhar todo o ciclo de vida de um Trabalho de Conclusão de Curso: do cadastro à aprovação, passando pela troca de status e pelo envio do arquivo em PDF.

O back-end (API em Django REST Framework) foi fornecido pelo professor. **Este repositório contém apenas o front-end**, uma SPA (*Single Page Application*) em Vue 3 que conversa com a API por HTTP e JSON.

> [!NOTE]
> **Repositório do back-end:** [ufla-prog-web/projeto-gestao-tccs](https://github.com/ufla-prog-web/projeto-gestao-tccs)

<br>

<!--
  PRINTS DA APLICAÇÃO (opcional, mas deixa o README bem mais bonito)

  1. Crie a pasta docs/img/ no repositório e salve os prints lá
     (por exemplo: painel.png, lista-tccs.png, detalhes.png, cadastro.png).
  2. Apague esta linha e a última linha deste comentário para ativar a seção.

## Telas

| Painel | Lista de TCCs |
|:---:|:---:|
| ![Painel](docs/img/painel.png) | ![Lista de TCCs](docs/img/lista-tccs.png) |

| Detalhes e status | Cadastro com PDF |
|:---:|:---:|
| ![Detalhes](docs/img/detalhes.png) | ![Cadastro](docs/img/cadastro.png) |

<br>

-->

## Funcionalidades

<table>
  <tr>
    <td width="260" align="center"><img src="https://img.shields.io/badge/Painel_de_estat%C3%ADsticas-14213d?style=for-the-badge" alt="Painel de estatísticas"></td>
    <td>
      <ul>
        <li><b>5 indicadores</b> (total de TCCs e contagem por status) e <b>6 gráficos</b>: status, tipo de trabalho, semestre da defesa, idioma, orientadores com mais TCCs e cursos.</li>
        <li>Gráficos <b>desenhados à mão</b> com HTML, CSS e SVG, sem nenhuma biblioteca de gráficos.</li>
        <li>A legenda do gráfico de status é <b>clicável</b>: leva à lista de TCCs já filtrada por aquele status.</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="260" align="center"><img src="https://img.shields.io/badge/Listagem_e_busca-2a4a8a?style=for-the-badge" alt="Listagem e busca de entidades"></td>
    <td>
      <ul>
        <li>Seis listagens: <b>TCCs, alunos, professores, cursos, departamentos e unidades acadêmicas</b>.</li>
        <li><b>Busca</b>, <b>ordenação por coluna</b> (clique no cabeçalho) e <b>paginação</b> de 10 em 10.</li>
        <li>Na lista de TCCs, a busca por título ou resumo é feita no servidor e há <b>três filtros combináveis</b>: status, tipo e semestre.</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="260" align="center"><img src="https://img.shields.io/badge/Cadastro_e_edi%C3%A7%C3%A3o-9a6310?style=for-the-badge" alt="Cadastro e edição de TCCs"></td>
    <td>
      <ul>
        <li>Formulário completo: título, resumo, palavras-chave, tipo, idioma, aluno, orientador, coorientador, banca e semestre da defesa.</li>
        <li><b>Validação</b> dos campos obrigatórios no navegador e exibição dos erros devolvidos pela API em cada campo.</li>
        <li>O mesmo formulário funciona em dois modos: <b>novo TCC</b> e <b>editar TCC</b>.</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="260" align="center"><img src="https://img.shields.io/badge/Altera%C3%A7%C3%A3o_de_status-2d6a4f?style=for-the-badge" alt="Alteração de status"></td>
    <td>
      <ul>
        <li>Tela de detalhes com todas as informações do trabalho e da banca.</li>
        <li>Troca entre os quatro status (<b>Em Elaboração, Enviado, Aprovado e Reprovado</b>) com <b>confirmação</b> antes de salvar e aviso de sucesso ou erro.</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="260" align="center"><img src="https://img.shields.io/badge/Arquivos_em_PDF-8c2f39?style=for-the-badge" alt="Gestão de arquivos (PDF)"></td>
    <td>
      <ul>
        <li>Envio do PDF <b>escolhendo</b> o arquivo ou <b>arrastando e soltando</b>.</li>
        <li>Validação de <b>extensão, arquivo vazio, tamanho máximo (20 MB)</b> e do <b>conteúdo</b> (assinatura <code>%PDF-</code>).</li>
        <li><b>Barra de progresso</b> durante o envio (<code>multipart/form-data</code>).</li>
        <li>Anexar ou substituir o PDF na tela de detalhes, com botão <b>Abrir PDF</b> e indicador de PDF na listagem.</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="260" align="center"><img src="https://img.shields.io/badge/Experi%C3%AAncia_de_uso-5b3f8c?style=for-the-badge" alt="Experiência de uso"></td>
    <td>
      <ul>
        <li>Identidade visual própria (azul-marinho e âmbar, fontes <i>Fraunces</i> e <i>Inter</i>) e ícones embutidos.</li>
        <li>Estados de <b>carregando</b>, <b>erro</b> (com botão de tentar de novo) e <b>lista vazia</b> em todas as telas.</li>
        <li>Avisos (<i>toasts</i>), layout <b>responsivo</b> com menu lateral e atributos de <b>acessibilidade</b> (<code>aria-*</code>, foco visível, navegação por teclado).</li>
      </ul>
    </td>
  </tr>
</table>

<br>

<p align="center"><img src="docs/img/divisor.svg" width="100%" height="8" alt=""></p>

## Tecnologias

| Tecnologia | Para que serve |
|---|---|
| **Vue 3** (Options API) | Interface reativa e componentes |
| **Vite** | Servidor de desenvolvimento e build |
| **Vue Router 4** | Rotas da SPA, parâmetros e *query strings* |
| **Axios** | Chamadas HTTP à API, com *interceptor* de erros |
| **CSS próprio** | Tema, layout e componentes, sem framework de CSS |

> [!TIP]
> **Escolha de projeto:** não usamos biblioteca de gráficos, de ícones nem de componentes visuais. Menos dependências significam menos risco de segurança e mais controle sobre o que o código faz.

<br>

<p align="center"><img src="docs/img/divisor.svg" width="100%" height="8" alt=""></p>

## Como rodar

O sistema precisa de **dois programas rodando ao mesmo tempo**: o back-end (API) e o front-end.

### Pré-requisitos

- **Node.js** `22.18+` ou `24.12+` (inclui o npm)
- **Python** `3.12+`
- **Git**

### 1. Back-end (API)

```bash
git clone https://github.com/ufla-prog-web/projeto-gestao-tccs.git backend
cd backend
python -m venv venv
```

Ative o ambiente virtual:

| Sistema | Comando |
|---|---|
| Windows (PowerShell) | `venv\Scripts\activate` |
| Linux / macOS | `source venv/bin/activate` |

Depois instale, prepare o banco, carregue os dados de exemplo e ligue o servidor:

```bash
pip install -r requirements.txt
python manage.py makemigrations core
python manage.py migrate
python load.py
python manage.py runserver
```

A API ficará em **http://127.0.0.1:8000/api/**. Deixe este terminal aberto.

### 2. Front-end

Em **outro terminal**:

```bash
git clone https://github.com/tainarafms/gestao-tccs-frontend.git frontend
cd frontend
npm install
npm run dev
```

Abra o endereço mostrado no terminal, normalmente **http://localhost:5173**.

### Configuração

O endereço da API fica no arquivo `.env`, na raiz do front-end:

```env
VITE_API_URL=http://127.0.0.1:8000/api/
```

Se a API estiver em outro endereço, altere essa linha e reinicie o `npm run dev`.

### Comandos disponíveis

| Comando | O que faz |
|---|---|
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm run build` | Gera a versão de produção na pasta `dist/` |
| `npm run preview` | Abre uma prévia local da versão de produção |

<details>
<summary><b>Problemas comuns</b></summary>

<br>

**No Windows, o `npm` diz que a execução de scripts está desabilitada.**
Rode uma vez no PowerShell e abra o terminal de novo:

```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

**As telas aparecem vazias ou com erro de conexão.**
Confira se o back-end está rodando (`python manage.py runserver`) e se o endereço do `.env` está correto.

**O comando `python` não é reconhecido.**
No Linux e no macOS use `python3`. No Windows, reinstale o Python marcando a opção *Add python.exe to PATH*.

</details>

<br>

<p align="center"><img src="docs/img/divisor.svg" width="100%" height="8" alt=""></p>

## Rotas da aplicação

| Rota | Tela |
|---|---|
| `/` | Painel de estatísticas |
| `/tccs` | Lista de TCCs (aceita `?status=0..3`) |
| `/tccs/novo` | Cadastro de TCC |
| `/tccs/:id` | Detalhes, troca de status e PDF |
| `/tccs/:id/editar` | Edição de TCC |
| `/alunos` | Lista de alunos |
| `/professores` | Lista de professores |
| `/cursos` | Lista de cursos |
| `/departamentos` | Lista de departamentos |
| `/unidades-academicas` | Lista de unidades acadêmicas |

<br>

<p align="center"><img src="docs/img/divisor.svg" width="100%" height="8" alt=""></p>

## Estrutura do projeto

```text
src/
├── assets/          # tema.css (cores, fontes, botões, tabelas)
├── components/
│   ├── charts/      # KpiCard, BarChart, ColumnChart, DonutChart (feitos à mão)
│   ├── forms/       # CampoTexto, CampoSelect, CampoArquivo (upload de PDF)
│   ├── layout/      # AppLayout (menu lateral e estrutura da página)
│   ├── lists/       # ListaRecurso (tabela com busca, ordenação e paginação)
│   └── ui/          # AppCard, StatusBadge, StatusSelector, toasts, ícones...
├── constants/       # Opções de status, tipo, idioma e semestre
├── router/          # Definição das rotas
├── services/        # api.js (Axios) e recursos.js (uma função por endpoint)
├── stores/          # Estado compartilhado dos avisos (toasts)
├── utils/           # Funções que transformam os dados em gráficos
└── views/           # Telas: Painel, listagens e telas de TCC (tccs/)
```

<details>
<summary><b>Decisões de projeto</b></summary>

<br>

- **Camada de serviços:** nenhuma tela chama o Axios diretamente. Tudo passa por `services/`, o que concentra o endereço da API e o tratamento de erros em um só lugar.
- **Interceptor de erros:** o `api.js` traduz os erros técnicos do Axios em mensagens claras em português e repassa os erros por campo para os formulários.
- **Componentes reaproveitados:** uma única `ListaRecurso` atende as seis listagens, e um único formulário atende o cadastro e a edição de TCC.
- **Filtros na URL:** os filtros do painel viajam por *query string* (`/tccs?status=2`), então o botão voltar e o compartilhamento de links funcionam.
- **Validação em camadas:** o PDF é verificado por extensão, tamanho e assinatura do conteúdo no navegador, e os erros do servidor aparecem em cada campo.
- **Sem bibliotecas extras de interface:** gráficos, ícones e componentes são próprios.

</details>

<br>

<p align="center"><img src="docs/img/divisor.svg" width="100%" height="8" alt=""></p>

## API consumida

Todas as chamadas partem de `VITE_API_URL` (`http://127.0.0.1:8000/api/` por padrão).

| Recurso | Endpoint | Uso no front-end |
|---|---|---|
| TCCs | `/tccs/` | Listar, buscar, cadastrar, editar, trocar status e enviar PDF |
| Estatísticas | `/tccs/estatisticas/` | Dados do painel |
| Alunos | `/alunos/` | Listagem e opções do formulário |
| Professores | `/professores/` | Listagem e opções do formulário |
| Cursos | `/cursos/` | Listagem |
| Departamentos | `/departamentos/` | Listagem |
| Unidades acadêmicas | `/unidades-academicas/` | Listagem |

<br>

<p align="center"><img src="docs/img/divisor.svg" width="100%" height="8" alt=""></p>

## Equipe

<table align="center">
  <tr>
    <td align="center" width="320">
      <br>
      <a href="https://github.com/LeticiaGNM">
        <img src="https://github.com/LeticiaGNM.png?size=200" width="110" height="110" alt="Foto de perfil de Letícia Gabriella Nascimento de Morais">
      </a>
      <br><br>
      <b>Letícia Gabriella<br>Nascimento de Morais</b>
      <br>
      <a href="https://github.com/LeticiaGNM"><img src="https://img.shields.io/badge/GitHub-LeticiaGNM-14213d?style=for-the-badge&logo=github&logoColor=e8a33d" alt="Perfil de LeticiaGNM no GitHub"></a>
      <br><br>
    </td>
    <td align="center" width="320">
      <br>
      <a href="https://github.com/tainarafms">
        <img src="https://github.com/tainarafms.png?size=200" width="110" height="110" alt="Foto de perfil de Tainara de Fátima Matias Souza">
      </a>
      <br><br>
      <b>Tainara de Fátima<br>Matias Souza</b>
      <br>
      <a href="https://github.com/tainarafms"><img src="https://img.shields.io/badge/GitHub-tainarafms-14213d?style=for-the-badge&logo=github&logoColor=e8a33d" alt="Perfil de tainarafms no GitHub"></a>
      <br><br>
    </td>
  </tr>
</table>

<br>

**Disciplina:** GAC116 – Programação Web · Universidade Federal de Lavras (UFLA)

<br>

<p align="center"><img src="docs/img/divisor.svg" width="100%" height="8" alt=""></p>

## Licença

Distribuído sob a licença **MIT**. Consulte o arquivo [LICENSE](LICENSE) para mais detalhes.

<br>

<div align="center">

Desenvolvido com Vue.js · GAC116 – Programação Web · UFLA

</div>