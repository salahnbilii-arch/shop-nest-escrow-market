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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.

<!-- LOVABLE:END -->

## Marketplace architecture

- Keep public marketplace data in the shared query and money actions in transaction-safe database functions; one source prevents divergent counts and client-written balances.
- Keep visual tokens in the global stylesheet and uploaded imagery behind the typed asset map; screens share the supplied visual identity.
- Start one escrow deadline workflow per checked-out order in the authenticated checkout handler; deadlines must survive closed browser tabs.
- Read wallet totals from the protected aggregate function rather than summing paginated history; history limits must not change balances.
- Store seller-uploaded images in private storage and serve only publicly referenced listing images through a read-only media endpoint; unlisted files must remain private.
- Resolve the legacy shop alias after browser authentication using the current profile username; SSR has no browser session.
- Every money field uses the shared MoneyInput, which keeps the full typed digits and rounds once to cents; per-keystroke rounding compounds errors (99.989… → 100.08).
