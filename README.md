# RNCWEB — Catálogo de demonstração

HTML, CSS e JavaScript nativos. Fotos ilustrativas geradas por IA, em WebP responsivo. Carrinho local e finalização pelo WhatsApp; pagamento e entrega a confirmar.

V3: AVIF com fallback WebP, preload responsivo do hero, cache de imagens, indexação de busca e ordenação pré-calculada. Metas LCP ≤ 1 s, INP ≤ 130 ms, CLS < 0,1; dependem de medições em produção.

V4: manifesto JSON `dados-catalogo` com id estável, nome, categoria, preço inteiro em centavos, descrição e identificador de imagem. Apenas 6 cards por página; busca e ordenação global, carrinho independente da página. O futuro painel deve gerar o manifesto e os 6 cards iniciais no servidor/edge, converter uploads em 320/640 AVIF e WebP (4:3), usar identificadores de imagem versionados e autenticação no servidor. Não existe painel administrativo nesta demonstração.
