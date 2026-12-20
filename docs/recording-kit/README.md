# Kit de gravação (referência)

Scripts que gravaram os vídeos da landing do Praxis e varreram as telas atrás de texto que sai do card.
**São de referência**, não rodam sozinhos aqui: têm caminhos absolutos do Windows (Chromium do Playwright,
ffmpeg do winget, pasta do projeto) e os roteiros em `scenes.mjs` são específicos do Praxis. Copie e adapte.

- `lib.mjs`: abre o app com Playwright, desenha um cursor de sistema operacional por cima da página
  (seta, mãozinha e cursor de texto conforme o `cursor` do elemento sob o mouse), move o mouse em curvas com
  aceleração e frenagem, captura quadros com o screencast do Chrome e codifica em VP9 com ffmpeg.
  Enquanto grava, roda `audit.mjs` a cada ~1 s e avisa se algum texto sai do card ou fica cortado.
- `audit.mjs`: a função que acha texto fora do card ou cortado (reticências, `overflow: hidden`).
- `scenes.mjs`: um roteiro por vídeo (`node scenes.mjs tour library ...`).
- `overflow.mjs`: varre todas as páginas do app, por cargo e em 4 tamanhos de tela, com o `audit.mjs`.

O passo a passo de como usar isso num projeto novo está no playbook "versão única com contas de demonstração", guardado fora do repositório, na pasta Frontista/Padrões.
