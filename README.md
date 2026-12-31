# Quiz da confraternização

Jogo de perguntas para festa, em telão ou celular: escolhe-se a categoria, a pergunta aparece e as alternativas são reveladas uma a uma. A errada é eliminada até alguém acertar. São 380 perguntas em 12 categorias, em HTML, CSS e JavaScript puros.

![Tela de categorias](telas_sugeridas/C1_categorias.png)
![Resposta certa](telas_sugeridas/C3_resposta_certa.png)

## Como usar

Abra `index.html` com dois cliques (Chrome ou Edge). Funciona sem internet.

- Escolha a categoria. A pergunta aparece sozinha: `Espaço`, seta direita ou passador de slides mostra uma alternativa por vez.
- `T` ou o ícone de relógio dispara o cronômetro (30 s), a qualquer momento. De novo, cancela. O tempo muda em **Ajustes**.
- Clique na resposta. A errada é eliminada; ao acertar, volte às categorias.
- Pergunta aberta (mesmo pulada) não se repete. Para liberar: botão **Ajustes**, por categoria ou tudo.
- O histórico fica no navegador: use sempre o mesmo navegador e a mesma pasta.
- Teclas: `F` tela cheia, `1` a `9`, `0`, `-` e `=` (décima, décima primeira e décima segunda) categoria, `A` a `D` resposta.
- Quem aperta primeiro é decidido pelo equipamento Arduino, que não se comunica com este sistema.

Para mudar perguntas, edite `perguntas/perguntas.txt` e rode `python perguntas/montar.py`. Formato: `pergunta | CERTA | errada | errada | errada | comentário opcional`.
Categoria nova: acrescente `# Nome` e as perguntas no fim do mesmo arquivo. Ela recebe cor e estrela automáticas; para cor e ícone próprios, inclua em `VISUAL`, no `jogo.js`. A tela comporta até 18 categorias.
