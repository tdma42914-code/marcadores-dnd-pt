# Marcadores D&D em Português — versão inicial

Extensão independente para Owlbear Rodeo, inspirada no fluxo visual do Condition Markers.

## O que esta versão já implementa

- Janela no Owlbear com condições em português.
- Seleção múltipla de tokens: aplica a ação aos tokens selecionados.
- Ativar/desativar condições individualmente.
- Inspiração e Inspiração Heroica como recursos independentes.
- Exaustão selecionável de 0 a 6.
- Dados salvos no metadata do token, sincronizados pela cena.
- Uma etiqueta visual anexada ao token, com os ícones ativos e o nível de exaustão.

## Observações importantes

Esta é uma primeira versão de desenvolvimento. Ela ainda precisa ser testada dentro de uma sala real do Owlbear Rodeo, em especial o posicionamento e o comportamento da etiqueta anexada ao token. A interface foi escrita com o SDK oficial, mas não foi possível validar a execução no ambiente hospedado do Owlbear nesta etapa.

## Requisitos

- Node.js 18 ou superior
- npm
- Conta no Owlbear Rodeo

## Rodar localmente

1. Instale Node.js.
2. Abra um terminal nesta pasta.
3. Execute:

   ```bash
   npm install
   npm run dev
   ```

4. O Vite mostrará um endereço local, normalmente `http://localhost:5173`.
5. No Owlbear Rodeo, adicione uma extensão usando o manifesto:
   `http://localhost:5173/manifest.json`
6. Habilite a extensão na sala.

Para uso permanente, publique o conteúdo da pasta `dist` em um host HTTPS estático (por exemplo, GitHub Pages, Netlify ou Vercel) e cadastre a URL HTTPS do `manifest.json`.

## Personalização

As condições e seus ícones estão no início de `src/main.js`, no array `CONDITIONS`. A chave de dados usa o namespace `com.marcadoresdnd.portugues` para evitar conflito com outras extensões.
