# Star Evolution Offline

Simulador de gestão de futebol para um jogador. Crie um clube, monte o elenco, dispute a liga e a copa e administre as contas ao longo das temporadas. A versão 0.4.0 funciona localmente, sem servidor de partidas, cadastro remoto ou conexão durante o jogo.

Esta é uma adaptação independente e não oficial. Os menus e o fluxo foram estudados a partir do manual e de registros históricos de [escalação](https://www.facebook.com/photo.php?fbid=155101467837179) e [relatório](https://www.facebook.com/photo.php?fbid=155101451170514). O simulador foi implementado por aproximação. As fórmulas do servidor histórico são desconhecidas. O repositório usa um tema vetorial próprio e não inclui o cliente antigo nem seus recursos gráficos.

## Primeira semana

1. Abra a aplicação conforme a seção [Desenvolvimento](#desenvolvimento). Sem carreira salva, o jogo pede o nome do clube e do dirigente. Use pelo menos dois caracteres em cada nome, escolha duas cores diferentes e, escolha o estado do clube e, se quiser, informe o estádio. Confira a prévia e clique em **Criar clube**.
2. Você começa com R$ 320.000, 1.850 torcedores, 20 jogadores e um estádio de 2.000 lugares. Em **Clube**, edite o escudo ou clique na camisa para personalizar o uniforme. Para o escudo, use uma imagem própria PNG, JPG ou WebP de até 5 MB.
3. Confira a energia dos titulares em **Jogadores**. Abra **Escalação**, escolha uma formação e defina reservas, capitão e cobradores. Salve o plano.
4. Para testar o elenco, marque um amistoso em **Jogos** antes de quarta-feira, se a data estiver livre. Ajuste o treino antes de quinta. Confira o caixa antes do fechamento de sábado.
5. Avance um dia por vez para acompanhar os eventos ou use **Próximo jogo**. O calendário avança também os treinos, obras, leilões e pagamentos intermediários. Consulte o **Correio** para rever avisos.

## Calendário e competições

**Para entrar no formato brasileiro**, abra **Opções e carreira → Nova carreira**. Se já existe um save de oito clubes, ele conserva as regras de 98 dias. Para manter uma segunda cópia, use a gravação manual antes de confirmar. Confira o [histórico de versões](CHANGELOG.md).

Ao fundar o clube, escolha entre os 26 estados e o Distrito Federal. A sede define o estadual. O jogo cria 50 clubes por unidade federativa contando o seu, totalizando 1.350 equipes fictícias e 27 mil profissionais. Seu time inicia na Série D. A temporada dura 52 semanas, com 16.971 jogos oficiais no país.

| Competição | Datas | Regulamento |
|---|---|---|
| 27 estaduais | Domingos das semanas 1 a 6 | 50 times da mesma UF em eliminatórias |
| Séries A, B, C e D | Domingos das semanas 7 a 44 | 20 times por série, ida e volta, 38 rodadas |
| Liga de Acesso | Domingos alternados das semanas 7 a 41 | 127 grupos de dez, ida e volta, 18 rodadas |
| Copa do Brasil | Quartas a cada três semanas, da 7 à 37 | Todos os 1.350 clubes, 11 fases |
| Copa de Juniores | Quartas a cada três semanas, da 8 à 38 | Todos os clubes com equipes de até 20 anos |
| Encerramento | Semanas 45 a 52 | Preparação, amistosos, treinamento e obrigações financeiras |

Nas ligas, uma vitória vale três pontos e um empate vale um. Os desempates usam saldo, gols marcados e nome. Os quatro últimos de cada série descem e os quatro primeiros das séries B, C e D sobem. Os quatro melhores líderes da Liga de Acesso entram na Série D. Consulte **Clube → Divisão** para mudar de tabela. Em **Liga de Acesso**, escolha **Líderes** para comparar os grupos. A troca de divisão ocorre na virada da temporada.

As eliminatórias são em jogo único com pênaltis no empate. Na primeira fase, 14 clubes por estadual e 698 em cada copa nacional avançam por sorteio, sem jogar. Os próximos confrontos aparecem quando a fase anterior termina. Acesse **Jogos → Copas e estaduais** para acompanhar resultados e campeões. Os jogos do seu time aparecem primeiro. O histórico detalhado prioriza suas partidas e as rodadas recentes, enquanto os demais confrontos de copa guardam placares e pênaltis.

Em **Juniores**, expanda **Copa de Juniores** para ver os titulares previstos. A comissão combina atletas da academia e profissionais de até 20 anos, completando o grupo com jovens locais até ter pelo menos 16 disponíveis. Os complementos não entram automaticamente no elenco profissional. A partida da base usa cópias, sem alterar energia, lesões ou gols dos profissionais.

### Como os rivais jogam

Os clubes começam em cinco níveis com variação individual de habilidades e possibilidade de destaques. Antes de cada partida, o treinador automático calcula a melhor atribuição de jogadores disponíveis às posições em cada um dos sete esquemas. A escolha maximiza a soma de aptidão por função, considerando energia e indisponibilidades. Isso não prevê o resultado da partida.

Leilões incluem jogadores retirados de elencos reais da simulação. O time vendedor abre espaço para uma revelação, e o atleta leiloado pode ser contratado ou retornar sem propostas. Na virada anual, os adversários ajustam seu nível à divisão e substituem um veterano por um jovem. Essas regras são próprias da versão offline. Não há contas online nem pagamentos reais.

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

Salário e valor de mercado dependem da habilidade do atleta na sua melhor posição. A idade pesa só no valor (prêmio de juventude) e reduz o salário após os 31 anos. Aos sábados, confira receitas, salários, instalações e comissão técnica. O saldo negativo gera juros de 5% ao mês, cobrados semanalmente. A torcida cresce com marketing e resultados até um teto que depende da divisão: R$ 60 mil na Série A, 40 mil na B, 25 mil na C e 15 mil na D e na Liga de Acesso. Bilheteria em casa, lojas, clube social e premiações ajudam a cobrir os custos. A Copa do Brasil paga R$ 100 mil ao campeão, o estadual R$ 50 mil e a Copa de Juniores R$ 30 mil. A premiação da liga depende da colocação.

No mercado, compare o salário e a condição do atleta antes do lance. O dinheiro de propostas em aberto fica reservado. Ao vender, estabeleça o lance inicial e acompanhe o leilão de quatro dias. A venda cobra 4% de taxa e deve preservar ao menos 12 jogadores no elenco. Sem comprador, o jogador volta ao clube. Agenciamento é uma operação separada, com custo de 2,5% e possível comissão de 5% sobre transferências simuladas.

## Salvar e recomeçar

- O jogo grava automaticamente. Em **Opções e carreira**, faça também uma cópia manual antes de uma experiência importante. Restaurar uma cópia altera a carreira ativa.
- **Nova carreira** abre o formulário vazio. Cancelar mantém o progresso. Confirmar guarda a campanha ativa no espaço **Carreira anterior**. Há apenas uma vaga anterior e uma cópia manual independente.
- No macOS, o Tauri grava em `~/Library/Application Support/br.skillfall.starevolutionoffline/carreira.sqlite3`. Feche o jogo antes de copiar o banco. **Exportar JSON** permite inspecionar os dados. Evite publicar arquivos com nomes ou imagens pessoais.
- No navegador, os dados ficam no IndexedDB daquele perfil e origem, com leitura de saves antigos do localStorage. Trocar de porta, mover o HTML ou limpar dados pode tornar a carreira inacessível. O navegador e o aplicativo não compartilham progresso. O HTML portátil não incorpora o save.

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
| npm run balance -- 64 | Ensaio do formato de oito clubes com 64 sementes para cada uma das 21 combinações |

O alvo desktop configurado é macOS. Windows, Linux e dispositivos móveis ainda precisam de validação.

### Instalação e assinatura no macOS

Os instaladores ficam em [Releases](https://github.com/otaviocorrea/star-evolution-offline/releases). O app do macOS recebe assinatura ad hoc, sem Developer ID. Na primeira abertura, use clique direito > Abrir, ou rode `xattr -dr com.apple.quarantine "/Applications/Star Evolution Offline.app"`. Para assinar e notarizar no workflow, cadastre nos secrets do repositório `APPLE_CERTIFICATE`, `APPLE_CERTIFICATE_PASSWORD`, `APPLE_SIGNING_IDENTITY`, `APPLE_ID`, `APPLE_PASSWORD` e `APPLE_TEAM_ID`.

### Aviso de nova versão

Ao abrir, o jogo consulta uma vez a API pública do GitHub (`releases/latest`). Se houver versão mais nova, mostra um aviso com o botão Baixar, que abre a página do release no navegador. Essa é a única conexão de rede do jogo. Sem internet, nada aparece, e nenhum dado da carreira é enviado. Dispensar esconde o aviso daquela versão.

### Mapa do código

- [Brasil](src/brasil.ts) gera as equipes, organiza a temporada e otimiza as escalações. [Testes nacionais](tests/brasil.test.ts) verificam duas temporadas completas.
- [Motor](src/game.ts) e [posições](src/positions.ts) controlam calendário, simulação, finanças e escalações.
- [Cadastro](src/Setup.tsx), [carreira](src/App.tsx) e [telas](src/Classic.tsx) organizam o fluxo.
- [Escalação](src/Lineup.tsx), [partida](src/MatchReport.tsx), [relatório](src/FinalReport.tsx) e [estádio](src/StadiumView.tsx) implementam as telas especializadas.
- [Persistência](src/storage.ts) seleciona o armazenamento do navegador ou os [comandos SQLite](src-tauri/src/main.rs).

Consulte o [ensaio de balanceamento](docs/balanco/README.md) para ver resultados antes e depois, sementes e limitações. Para colaborar, leia as [regras de contribuição](CONTRIBUTING.md). A [licença](LICENSE) permite uso pessoal e contribuições, com restrições de redistribuição e exploração comercial. Os direitos sobre materiais históricos pertencem aos respectivos titulares.
