# Gestão de TCCs — Frontend

Front-end em **Vue 3** do Sistema de Gestão de Trabalhos de Conclusão de Curso (TCC), desenvolvido para a disciplina **GAC116 – Programação Web** (UFLA).

## Integrantes

- Letícia Gabriella Nascimento de Morais
- Tainara de Fátima Matias Souza

## Sobre o projeto

O sistema permite gerenciar TCCs, alunos e professores por meio de uma interface web que consome uma API REST feita em Django REST Framework (fornecida pelo professor).

Funcionalidades previstas:

- Listagem e busca de alunos, professores e TCCs
- Cadastro de TCCs
- Alteração do status de um TCC
- Upload de PDF do TCC

*Projeto em desenvolvimento.*

## Tecnologias

- Vue 3 (Options API)
- Vite
- Vue Router
- Axios

## Como rodar

O projeto precisa de dois programas rodando ao mesmo tempo.

### 1. Backend (API)

Repositório: https://github.com/ufla-prog-web/projeto-gestao-tccs

```bash
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python manage.py makemigrations core
python manage.py migrate
python load.py
python manage.py runserver
```

A API fica em `http://127.0.0.1:8000/api/`.

### 2. Frontend

```bash
npm install
npm run dev
```

Abra o endereço mostrado no terminal (normalmente `http://localhost:5173`).

## Licença

Projeto acadêmico.