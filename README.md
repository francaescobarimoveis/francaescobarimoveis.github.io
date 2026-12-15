# Landing França e Escobar Imóveis

Site estático (HTML, CSS e JS), sem custo de servidor. Publicado pelo GitHub Pages.

## Como cadastrar um imóvel
1. Colocar as fotos em `fotos/CODIGO/` (ex.: `fotos/CAS29/01-capa.jpg`, `02-fachada.jpg`...), já reduzidas (até 1600 px, JPG leve).
2. Adicionar um bloco em `data/imoveis.json` com: codigo, finalidade ("venda" ou "locacao"), tipo, titulo, bairro, cidade, valor, quartos, suites, banheiros, vagas, area_construida, area_total, descricao, caracteristicas, fotos, status ("disponivel" ou "negociado"), destaque (true/false).
3. Imóvel negociado: trocar `status` para "negociado" (mostra faixa) ou apagar o bloco.

`data/imoveis.exemplo.json` só serve para testar o layout (abrir o site com `?demo=1`).

## Ajustes sem mexer no código
Tudo em `js/config.js`: WhatsApp dos corretores, modo de divisão (alternar ou por assunto), horário, Instagram, IDs do GA4 e do Meta Pixel (só carregam se o visitante aceitar os cookies).

## Privacidade
Nenhum dado de cliente fica neste repositório. O formulário só monta uma mensagem de WhatsApp.
