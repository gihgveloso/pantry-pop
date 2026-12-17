# Antes de subir na Vercel

1. Gere uma chave NOVA do Gemini no Google AI Studio e apague a antiga (a antiga foi colada num chat).
2. Na Vercel, em Settings > Environment Variables, cadastre `GEMINI_API_KEY` com a chave nova. Nunca use o prefixo `VITE_`.
3. No Google Cloud, restrinja a chave à Generative Language API e defina um limite de cota.
4. Opcional: `ALLOWED_ORIGINS` com o domínio final, `RATE_LIMIT_PER_10MIN`, `DAILY_LIMIT`, `GEMINI_MODEL`.
5. Depois do deploy, gere uma receita no site para confirmar que a IA responde.
