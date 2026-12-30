# Mpox Informa

Endereço: https://mpox-informa.pages.dev

Site com informações sobre mpox no Brasil, com fonte e data em cada informação. Também divulga a Pesquisa Nacional da Situação de Saúde dos Homens (o questionário fica no Google Forms, nunca aqui).

## Como atualizar

1. Confira a informação na fonte oficial.
2. Mude o valor e a data no arquivo certo em `dados/`: `brasil.json`, `estados.json` ou `informacoes.json`.
3. Rode `python3 tools/construir.py`. As páginas `.html` são geradas: não edite à mão.
4. Peça revisão antes de publicar.

`python3 tools/verificar.py` lista o que venceu. Toda segunda-feira o GitHub faz isso e abre um lembrete em Issues.

`dados/participacao.json`: com `respostas`, `meta` e `atualizado_em` preenchidos com números reais, a página da pesquisa mostra a barra de participação.

## Regras

- Sem fonte, não entra. Se não deu para confirmar, a página diz que não foi confirmado.
- Nunca colocar aqui respostas da pesquisa, dados de pacientes ou senhas: este repositório é público.
- `buscadores: false` em `dados/config.json` esconde o site do Google. Mude para `true` para ele aparecer nas buscas.
- As ilustrações ficam em `img/artes/`. O menu é a lista `MENU` em `tools/construir.py`.

Mapa: @svg-maps/brazil (CC BY 4.0). Fontes: Fira Sans (OFL).

## Classificador da vacina

A regra fica em `vacina.js`. Se a norma mudar, altere a regra e a tabela de conferência em `tools/testar_vacina.js` e rode `node tools/testar_vacina.js`. O teste passa por todas as combinações de respostas.

## O que editar em cada arquivo

- `dados/estados.json`: texto da vacina, casos e exame de cada estado.
- `dados/locais.json`: locais de atendimento. `selo` pode ser `vacina`, `doses`, `referencia` ou `exame`. Só use `vacina` com fonte que diga que o serviço aplica.
- `dados/noticias.json`: notícias. Depois de 45 dias, saem sozinhas da página inicial.
- `dados/documentos.json`: documentos importantes. `profissionais: true` mostra também na página de profissionais.
- `dados/equipe.json` e `dados/instituicoes.json`: pessoas, fotos (`img/equipe/`) e instituições.

Depois de mudar um arquivo, rode `python3 tools/construir.py` e envie. Os arquivos em `dados/` são a versão que vale.
