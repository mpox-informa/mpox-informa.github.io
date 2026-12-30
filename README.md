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

## Como o site funciona

- **GitHub** (este repositório) guarda os arquivos.
- **Painel** (app.pagescms.org) edita as fichas da pasta `conteudo/`, sem mexer em código. O menu do painel vem do arquivo `.pages.yml`.
- **Cloudflare** percebe a mudança, roda `python3 tools/construir.py` e atualiza https://mpox-informa.pages.dev em cerca de 2 minutos.

A página https://mpox-informa.pages.dev/painel tem o passo a passo, as fichas esperando revisão e as que ficaram fora do site por erro de preenchimento.

## Onde fica cada coisa

- `conteudo/`: **a versão que vale**. Uma ficha por pessoa, instituição, artigo, notícia, documento, dúvida, evento, local (por estado) e estado, além de `textos.json` e `pesquisa.json`.
- `dados/`: `equipe`, `instituicoes`, `documentos`, `noticias`, `festas`, `duvidas`, `locais`, `estados` e `participacao` são gerados a partir de `conteudo/`. Não edite. Os outros (`brasil`, `informacoes`, `config`, `mapa`, `contornos`, `cidades`) são editados aqui.
- `tools/juntar.py`: confere as fichas e gera `dados/`. `tools/construir.py`: chama o `juntar.py` e gera as páginas.
- As páginas `.html` são geradas. Não edite à mão.

Sintomas, regra da vacina, orientações para profissionais e números nacionais ficam fora do painel de propósito: mudam no código, com revisão.

Tudo aqui é público, inclusive fichas em revisão e o histórico. Nada de dado de paciente, resposta da pesquisa ou contato pessoal.

## Contador de acessos

`functions/api/conta.js` soma visitas, páginas vistas e cliques (pesquisa, WhatsApp, telefone, mapa) em um banco D1 da Cloudflare, `mpox-informa-acessos`, ligado ao projeto com o nome `DB`. Só totais por dia: sem cookie, IP ou identificação. Os números aparecem em `/painel` e no rodapé de todas as páginas.

## Vacinômetro

`dados/vacinometro.json`, lido nos dois painéis do Ministério indicados em `informacoes.json` (id `vacinometro`). Rever a cada 7 dias.

## Relatos de visitantes ("Fui ou liguei para este local")

`relato.js` e `functions/api/relato.js`. Guardam só local, opção, se foi por telefone e o dia, na tabela `relato` do mesmo banco D1. Aparecem no cartão a partir de 2 relatos iguais, junto com os que dizem o contrário. Com mais de 7 dias, o cartão avisa que são antigos; com 30, são apagados. Não mudam a etiqueta do local: isso é trabalho da equipe, na ficha. Preencher **Relatos conferidos em** na ficha tira os relatos até aquela data.
