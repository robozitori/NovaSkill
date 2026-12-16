<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## NovaSkill architecture

- `PROJECT_KNOWLEDGE.md` is the product source of truth; `src/lib/novaskill-data.ts` is its single typed source of business values so display components never duplicate metrics.
- All derived NovaSkill values belong in pure functions in `src/lib/novaskill-calculations.ts`, with rule tests beside the existing Vitest suite, because displayed recommendations must remain reproducible.
- Keep the one-page report in `src/routes/index.tsx` and its seven sections in `src/components/novaskill/`; do not add backend, database, auth, or decorative controls.

- Keep demand, funnel and staffing interaction state in focused report components and use shared pure calculations for their outputs; the staffing selection lives in the route's `managers` search param so scenarios are reproducible without mutating source metrics.
