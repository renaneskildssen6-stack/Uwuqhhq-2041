# web

Unified server — serves both the Hono API under `/api` and the React frontend from a single Bun.serve process.

## Run

```bash
bun run dev
```

The server port is configured automatically.

## Typecheck and build

```bash
bun run typecheck
bun run build
```

## Arsenal de Identidade

O catálogo público fica em `src/shared/cosmetics.ts`. A loja funciona sem credenciais para prévias e itens grátis. `tools/compose-soundtrack.py` recompõe os 42 temas procedurais e quatro efeitos com NumPy e FFmpeg; os demais áudios já estão em `public/audio/`.

### Pagamentos

O checkout é somente Pix pelo Mercado Pago. As 13 ofertas são compras únicas em BRL. No ambiente `MP_PIX_MODE=sandbox`, a loja usa `MP_TEST_ACCESS_TOKEN` e sinaliza que o QR não deve ser pago com dinheiro real. Um retorno do navegador não comprova o pagamento.

Para produção, configure `MP_ACCESS_TOKEN`, `MP_SELLER_ID` (identidade da conta recebedora) e `MP_WEBHOOK_SECRET` (assinatura da aplicação). No Mercado Pago, aponte a notificação de pagamentos para `https://<origem-publicada-do-jogo>/api/webhooks/mercadopago`. Só mude `MP_PIX_MODE=live` depois de validar a origem publicada e a assinatura. O servidor confere titular do pedido, conta recebedora, moeda, valor e confirmação na API do Mercado Pago. Compras de teste e de produção ficam em inventários separados.
