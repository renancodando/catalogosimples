# RNCWEB — Catálogo simples

Demonstração estática de floricultura. HTML semântico, CSS e JavaScript nativos, sem instalação, CDN, framework ou banco de dados.

## Executar
Abra index.html ou use um servidor estático (por exemplo, python -m http.server 8080). Deploy estático com raiz do repositório e sem comando de build.

## Responsividade intrínseca
Grid auto-fit/auto-fill, minmax(), min(), max(), clamp(), Flexbox com quebra natural, unidades cqi, container queries locais e limites de conteúdo. Media queries apenas para mudanças estruturais e preferências de acessibilidade. Não existe detecção de aparelho nem IA. Nenhum listener de resize ou scroll; navegador resolve as restrições. Imagens têm dimensões explícitas e proporções estáveis.

## Pedidos
Busca sem acentos, filtros, ordenação, detalhes, carrinho persistente localmente, valores em centavos, quantidade, retirada/entrega, endereço, data, período, cartão, observações e preferência de pagamento. O WhatsApp comercial é 5528992745086. Dados pessoais do formulário não são persistidos. Nenhum pagamento é processado, frete e estoque são confirmados manualmente.

## Imagens
Ilustrações SVG originais, locais e geradas proceduralmente, não fotografias. Formas repetidas são instanciadas via defs/use, com coordenadas arredondadas para evitar redundância. Produtos e preços de exemplo. Substitua por WebP/AVIF reais mantendo dimensões. 

## Validação
Metas, não medições: sem overflow horizontal de 280 a 2560 px; LCP ≤ 2,5 s; CLS ≤ 0,1; INP ≤ 200 ms; testar zoom, teclado e leitores de tela. Lighthouse e testes em navegador são necessários antes de alegar pontuações. 

Autoria RNCWEB.
