# Star Evolution Offline

Simulador de gestão de futebol para um jogador. Crie um clube, monte o elenco, dispute a liga e a copa e administre as contas ao longo das temporadas. A versão 0.3.0 funciona localmente, sem servidor de partidas, cadastro remoto ou conexão durante o jogo.

Esta é uma adaptação independente e não oficial. Os menus e o fluxo foram estudados a partir do manual e de registros históricos de [escalação](https://www.facebook.com/photo.php?fbid=155101467837179) e [relatório](https://www.facebook.com/photo.php?fbid=155101451170514). O simulador foi implementado por aproximação. As fórmulas do servidor histórico são desconhecidas. O repositório usa um tema vetorial próprio e não inclui o cliente antigo nem seus recursos gráficos.

## Primeira semana

1. Abra a aplicação conforme a seção [Desenvolvimento](#desenvolvimento). Sem carreira salva, o jogo pede o nome do clube e do dirigente. Use pelo menos dois caracteres em cada nome, escolha duas cores diferentes e, se quiser, informe região e estádio. Confira a prévia e clique em **Criar clube**.
2. Você começa com R$ 320.000, 1.850 torcedores, 20 jogadores e um estádio de 2.000 lugares. Em **Clube**, edite o escudo ou clique na camisa para personalizar o uniforme. Para o escudo, use uma imagem própria PNG, JPG ou WebP de até 5 MB.
3. Confira a energia dos titulares em **Jogadores**. Abra **Escalação**, escolha uma formação e defina reservas, capitão e cobradores. Salve o plano.
4. Para testar o elenco, marque um amistoso em **Jogos** antes de quarta-feira, se a data estiver livre. Ajuste o treino antes de quinta. Confira o caixa antes do fechamento de sábado.
5. Avance um dia por vez para acompanhar os eventos ou use **Próximo jogo**. O calendário avança também os treinos, obras, leilões e pagamentos intermediários. Consulte o **Correio** para rever avisos.

## Calendário e competições

A temporada tem 98 dias. Oito clubes disputam a liga em turno e returno, com 14 rodadas aos domingos. A vitória vale três pontos e o empate vale um. Acompanhe a classificação e o saldo de gols. Na copa, os oito participantes jogam eliminatórias em quartas-feiras reservadas. Empates são decididos nos pênaltis. Amistosos não dão pontos na liga.

Os outros clubes são controlados pelo simulador. A região identifica o clube. Não há usuários conectados, competições regionais online, agendamento com outros dirigentes, assinaturas VIP ou pagamentos reais.

## Elenco e tática

Na ficha, compare força, velocidade, resistência, forma, reflexos, posicionamento, jogo aéreo, desarme, chute, armação, técnica e passe. A importância de cada atributo depende da posição. Confira também idade, energia, lesões e salário. Use a busca para localizar jogadores e consultar outros clubes.

| Formação | O que observar no relatório |
|---|---|
| 3-5-2 | Posse com cinco meias e cobertura dos três defensores |
| 3-4-3 | Volume ofensivo e chances cedidas |
| 4-4-2 | Referência inicial para comparar os setores |
| 4-3-3 | Produção dos três atacantes com menos meias |
| 4-5-1 | Se a posse chega ao atacante isolado |
| 5-4-1 | Proteção defensiva e dificuldade para finalizar |
| 5-3-2 | Saída de bola com três meias e dois atacantes |

O campo oferece 65 posições. Mantenha o goleiro no gol e distribua dez jogadores de linha com até cinco defensores, cinco meias e quatro atacantes. Compare candidatos ao trocar um titular. Confira os quatro reservas por setor e defina capitão, faltas e pênaltis. Verifique se está editando o padrão ou o plano de uma partida específica. Um plano individual permite poupar titulares sem trocar a equipe padrão.

Escolha postura defensiva, equilibrada ou ofensiva. Mais jogadores no meio favorecem a posse. Atacar mais também aumenta a exposição. A disposição dos setores, os atletas disponíveis e o acaso afetam o resultado. Confira a escalação antes de avançar para evitar um W.O.

## Partida e relatório

Acompanhe o relógio, a narração, os gols e as substituições. Ajuste a velocidade para encurtar a apresentação. **Notas** mostra o desempenho individual, **Escalações** compara os times e **Resumo** apresenta os números da partida. Ao apito final, **Relatório** abre automaticamente com o resultado e a avaliação dos jogadores.

Use **Continuar** para voltar à carreira. Se fechar o jogo com o relatório pendente, ele reaparece ao abrir a carreira. Acesse **Último relatório** para rever o resultado ou abra uma partida concluída em **Jogos**. O replay usa os acontecimentos salvos e não concede pontos ou prêmios outra vez.

## Treino e formação de juniores

O treino ocorre às quintas. Escolha o fundamento, o trabalho físico e a intensidade. Idade, aptidão, participação, equipe técnica e instalações influenciam o desenvolvimento. A energia se recupera diariamente. Poupar um jogador cansado em um amistoso pode deixá-lo em melhores condições para a liga.

O alojamento começa no nível zero. Construa-o antes da primeira busca de juniores. Cada nível cria cinco vagas, até 25. Faça uma busca por semana, com custos de R$ 2 mil, 6 mil, 12 mil ou 22 mil. A formação leva de três a oito semanas. Acompanhe o prazo antes de promover o atleta e assumir o salário.

## Patrimônio e estádio

O patrimônio reúne estádio, alojamento, centro de treino, academia, lojas, clube social e marketing. Planeje uma obra por vez e reserve sete dias para a conclusão. Confira o custo de manutenção antes de ampliar. Obras que ultrapassariam o limite de saldo de −R$ 500 mil, descontadas as reservas, são bloqueadas.

Na maquete 3D, arraste para girar e selecione um dos oito setores para examinar sua capacidade. Faça alterações em módulos de 500 lugares, respeitando os limites indicados. A visualização depende de WebGL 2. Se a maquete falhar, confira a aceleração gráfica do navegador ou da WebView.

## Finanças, mercado e agenciamento

Aos sábados, confira receitas, salários, instalações e comissão técnica. O saldo negativo gera juros de 5%. Bilheteria em casa, lojas, clube social e premiações ajudam a cobrir os custos. O campeão da copa recebe R$ 100 mil. A premiação da liga depende da colocação.

No mercado, compare o salário e a condição do atleta antes do lance. O dinheiro de propostas em aberto fica reservado. Ao vender, estabeleça o lance inicial e acompanhe o leilão de quatro dias. A venda cobra 4% de taxa e deve preservar ao menos 12 jogadores no elenco. Sem comprador, o jogador volta ao clube. Agenciamento é uma operação separada, com custo de 2,5% e possível comissão de 5% sobre transferências simuladas.

## Salvar e recomeçar

- O jogo grava automaticamente. Em **Opções e carreira**, faça também uma cópia manual antes de uma experiência importante. Restaurar uma cópia altera a carreira ativa.
- **Nova carreira** abre o formulário vazio. Cancelar mantém o progresso. Confirmar guarda a campanha ativa no espaço **Carreira anterior**. Há apenas uma vaga anterior e uma cópia manual independente.
- No macOS, o Tauri grava em `~/Library/Application Support/br.skillfall.starevolutionoffline/carreira.sqlite3`. Feche o jogo antes de copiar o banco. **Exportar JSON** permite inspecionar os dados. Evite publicar arquivos com nomes ou imagens pessoais.
- No navegador, os dados ficam no armazenamento local daquele perfil e origem. Trocar de porta, mover o HTML ou limpar dados pode tornar a carreira inacessível. O navegador e o aplicativo não compartilham progresso. O HTML portátil não incorpora o save.

## Desenvolvimento

Use Git, [mise](https://mise.jdx.dev/) e, para o aplicativo, os [pré-requisitos do Tauri 2](https://v2.tauri.app/start/prerequisites/) do sistema. No macOS, instale as ferramentas de desenvolvimento do Xcode. Veja as versões fixadas em mise.toml. A primeira instalação requer internet.

~~~sh
git clone https://github.com/otaviocorrea/star-evolution-offline.git
cd star-evolution-offline
mise install
mise exec -- npm ci
mise exec -- npm run dev
~~~

Abra o endereço local exibido pelo Vite. Para jogar sem servidor de desenvolvimento, escolha um dos pacotes abaixo.

| Comando com mise exec -- | Saída |
|---|---|
| npm run build | Verificação TypeScript e arquivos web em dist/ |
| npm run portable | HTML autônomo em portable/index.html |
| npm run desktop | Aplicativo macOS em src-tauri/target/release/bundle/macos/ |
| npm test | Testes do simulador e da interface |
| npm run balance -- 64 | Ensaio reproduzível com 64 sementes para cada uma das 21 combinações |

O alvo desktop configurado é macOS. Windows, Linux e dispositivos móveis ainda precisam de validação. Não há instalador assinado incluído.

### Mapa do código

- [Motor](src/game.ts) e [posições](src/positions.ts) controlam calendário, simulação, finanças e escalações.
- [Cadastro](src/Setup.tsx), [carreira](src/App.tsx) e [telas](src/Classic.tsx) organizam o fluxo.
- [Escalação](src/Lineup.tsx), [partida](src/MatchReport.tsx), [relatório](src/FinalReport.tsx) e [estádio](src/StadiumView.tsx) implementam as telas especializadas.
- [Persistência](src/storage.ts) seleciona o armazenamento do navegador ou os [comandos SQLite](src-tauri/src/main.rs).

Consulte o [ensaio de balanceamento](docs/balanco/README.md) para ver resultados antes e depois, sementes e limitações. Para colaborar, leia as [regras de contribuição](CONTRIBUTING.md). A [licença](LICENSE) permite uso pessoal e contribuições, com restrições de redistribuição e exploração comercial. Os direitos sobre materiais históricos pertencem aos respectivos titulares.
