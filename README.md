# Boulevard Fashion Dog: landing page

Página única em HTML, CSS e JavaScript puros. Não precisa instalar nada: basta abrir `index.html` ou enviar a pasta para qualquer hospedagem.

## Onde alterar

| O quê | Onde |
|---|---|
| **Preços** | `index.html`, seção `#precos`. Os cartões de serviço leem o "a partir de" direto dessa tabela. |
| WhatsApp e telefone | `CONFIG.whatsappNumber` em `app.js` e busca por `99991-8934` / `5516999918934` em `index.html` |
| Horário | `index.html`: dados estruturados (topo do arquivo) e seção `#onde`. As regras de domingo e sábado à tarde ficam em `app.js` (`checkDate`, `initBooking`). |
| Textos dos serviços | `index.html`, seção `#servicos` (o texto da janela fica em `.svc-more`) |
| Desfile (fotos e legendas) | `index.html`, seção `#sobre`. As fotos ficam em `assets/look/`. |
| Fotos do trabalho da loja | `index.html`, seção `#trabalho`. Cada foto tem uma versão grande (900×1200) e uma `-sm` (480×640). |
| Avaliações e nota | `index.html`: topo, `#sobre` e `#avaliacoes` |
| Cores | variáveis no início de `styles.css` |

Autores e licenças das fotos: `CREDITOS.md`.
