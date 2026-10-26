# Project rules

- AI features call Lovable AI Gateway only from backend functions (e.g. `osint-email-ai`), via AI SDK Responses with structured output; the browser never holds the AI key. Why: keeps credentials and prompts server-side.
- AI summaries must be grounded in signals collected server-side and passed in the prompt; the model must not invent findings. Why: investigators rely on the output as evidence.
- Shared backend-function helpers live in `supabase/functions/_shared/`. Why: only that folder deploys alongside each function.
