# Ensaio das formações

Para repetir, use `mise exec -- node --import tsx scripts/balance.ts 64`. A saída é JSON. As sementes 1 a 64 foram repetidas para cada combinação de sete formações e três posturas. A versão inicial está no commit aef66e3. Cada amostra cobre 98 dias de calendário, desde o dia 1 até o fechamento do dia 98. A escalação inicial é selecionada por aptidão e os adversários são simulados. Os mesmos clubes iniciais participam dos dois ensaios, mas o sorteio de eventos posteriores pode mudar com os resultados.

As médias de gols e pontos usam exclusivamente a liga, com 896 partidas por combinação. Os jogos de copa variam conforme a classificação. O programa valida os participantes, as notas, os gols, os pontos, as chances e o desempate da copa. Uma falha encerra o processo com erro.

| Medida | [Inicial](antes.json) | [Ajustada](depois.json) |
|---|---:|---:|
| Temporadas | 1.344 | 1.344 |
| Partidas do clube na liga | 18.816 | 18.816 |
| Partidas do clube na copa | 2.170 | 2.137 |
| Gols por jogo de liga, somados os dois lados | 3,254 | 2,947 |
| Empates sem gols | 711 | 1.026 |
| Jogos com 7 ou mais gols | 774 | 510 |
| Posse média com três meias | 48,87% | 47,75% |
| Posse média com cinco meias | 50,91% | 52,04% |

Aumentamos o efeito do número de atletas em cada setor e reduzimos a conversão base das finalizações comuns. O objetivo era diferenciar os estilos e diminuir a frequência de goleadas. A postura ofensiva passou a marcar 1,647 gol por partida e sofrer 1,602. A defensiva marcou 1,342 e sofreu 1,296. O ganho ofensivo tem custo defensivo semelhante.

As diferenças pequenas em pontos por jogo não estabelecem um esquema superior. O ensaio mede o comportamento do simulador offline, sem dados históricos para calibrar o servidor original. A diversão, o mercado de longo prazo e as formações desenhadas manualmente exigem testes adicionais.

Nos JSON, style 0, 1 e 2 indicam postura defensiva, equilibrada e ofensiva. n é a quantidade de partidas de liga e cup a de copa. ppg, gf, ga, shots e pos são médias de pontos, gols a favor, gols contra, chances e posse. zeros, high e bench contam empates sem gols, jogos com pelo menos sete gols e substituições do clube na liga.
