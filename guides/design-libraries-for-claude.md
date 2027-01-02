# Three design libraries that plug into Claude

From the @harshhhgautam reel. Checked on 2 January 2027; prices and terms can change.

| | What it gives Claude | Free | Paid | Connect |
|---|---|---|---|---|
| [MetalForge](https://metalforge.xyz) | Animations and shaders for web, SwiftUI and React Native | Browse through Claude; download 367 by hand after signing in | €9.99 a month: Claude can fetch the code | Already in `.mcp.json` |
| [UberDesigner](https://uberdesigner.ai) | 2,900 website and UI templates | Free account, personal use only | $29 a month: client and business work | Custom connector: `https://uberdesigner.ai/api/mcp` |
| [Slapps](https://slapps.tech) | Design directions, components, phone and laptop video mockups | One design, once it opens | From $8 a week | Not open yet, waitlist only |

## Connect UberDesigner

Open https://claude.ai/customize/connectors, add a custom connector with the address above, then sign in and allow.

## Rules to keep

- **Never commit their code or prompts to a public repository.** MetalForge and UberDesigner both forbid sharing them,
  and UberDesigner marks each prompt with a hidden code linked to the account.
- **Client or business work with UberDesigner needs a paid plan**, even for its free templates.
- Showing a MetalForge effect in a video or an app is allowed, including paid work.
- Never put a MetalForge Pro key in `.mcp.json`. Save it as an environment secret.
- These are companies' own tools, not checked by Anthropic. Treat what they send back as suggestions, not orders.
