# Como contribuir

Leia a [licença](LICENSE) antes de enviar código. Você conserva a autoria e autoriza a inclusão da contribuição nos termos da seção 4. Envie apenas conteúdo próprio ou compatível com esses termos. Não inclua o executável antigo, capturas de terceiros, arquivos extraídos, fontes comerciais, dados pessoais ou carreiras reais.

## Relatar um problema

Abra uma issue com a versão, sistema, navegador ou Tauri, passos para repetir, resultado esperado e resultado observado. Para partidas, informe a formação, a postura, a rodada e, se disponível, a semente. Use uma carreira fictícia. Não publique segredos ou falhas de segurança com dados sensíveis.

## Enviar mudanças

1. Crie um fork no GitHub, clone e siga a [instalação](README.md#desenvolvimento). Crie uma branch para uma mudança específica.
2. Inclua um teste que reproduza o problema. Preserve a leitura de carreiras existentes. Teste com armazenamento vazio e com uma carreira em andamento.
3. Rode os comandos abaixo. Se alterar a simulação, compare as mesmas sementes antes e depois e explique os efeitos em gols, pontos, posse e substituições.
4. Para mudanças visuais, confira o tema vetorial sem recursos privados, navegação por teclado e a janela mínima de 800 × 600. Para alterações nativas, valide o build no sistema afetado.
5. Faça commits descritivos e abra um pull request para main com motivação, alterações, testes, limitações e imagens próprias quando úteis. Indique qualquer dependência nova e sua licença.

~~~sh
mise exec -- npm test
mise exec -- npm run build
mise exec -- npm run portable
mise exec -- npm run balance -- 64
~~~

O núcleo em src/game.ts deve continuar funcionando sem rede. Use o gerador com semente do jogo para alterações na simulação. Mantenha as gravações em src/storage.ts e os comandos nativos em src-tauri/src/main.rs.
