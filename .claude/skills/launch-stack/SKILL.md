---
name: launch-stack
description: The default "one tool per job" stack for launching a real web app or SaaS — coding, repo, framework, database, ORM, logins, domains, hosting, backend, emails, payments, analytics, search, errors, SEO. Use this whenever the user is starting, planning or shipping an app/SaaS/MVP and asks what to use ("what stack", "how do I launch this", "which database/hosting/payments/auth"), wants a launch checklist, or a project is missing one of these jobs (no error tracking, no analytics, no transactional email). Pick from the table instead of debating; swap a tool only for a concrete reason.
---

# Launch stack: one job, one tool

From a SaaS builder's framework post: "Everything you need to launch a real app, one job at a time."
The point is coverage. A real launch needs every row filled. Choosing the tool is quick; forgetting a job (errors, emails, search) is what hurts.

| Job | Default | What it does | Common swap (when) |
|---|---|---|---|
| Coding | **Cursor** (or Claude Code) | AI editor / agent | any agentic editor |
| Code library | **GitHub** | Repo, PRs, CI | GitLab (self-host) |
| Framework | **Next.js** | React full-stack, routing, SSR | Remix/React Router, SvelteKit, Nuxt |
| Database | **MongoDB** | Document DB (Atlas) | Postgres (Neon, Supabase) for relational data |
| ORM | **Prisma** | Typed schema, migrations, client | Drizzle (lighter, SQL-first) |
| Logins | **Google Cloud** (Google OAuth) | "Sign in with Google" client IDs | Auth.js / Better Auth / Clerk wrapping it |
| Domains | **Cloudflare** | Registrar at cost, DNS, proxy, SSL | — |
| Hosting | **Vercel** | Frontend + serverless for Next.js | Netlify, Cloudflare Pages |
| Backend | **Railway** | Long-running servers, workers, cron, DBs | Render, Fly.io |
| Emails | **Resend** | Transactional email API (+ React Email) | Postmark, SES |
| Payments | **Paddle** | Merchant of record: handles global tax/VAT | Stripe (you handle tax), Lemon Squeezy |
| Analytics | **Umami** | Privacy-friendly, cookieless, open source | Plausible, PostHog (product analytics) |
| Search | **Google Search Console** | Indexing, sitemaps, queries, coverage | + Bing Webmaster Tools |
| Errors | **Sentry** | Exceptions, traces, session replay | Highlight, Better Stack |
| SEO | **Open SEO** | SEO audit/tooling | `seo-*` skills in this repo |

## How to use it

1. For a new app, walk the table top to bottom and write the chosen tool next to each job in the README or plan. Write "skip" with a reason rather than leaving a row blank.
2. For an existing app, audit which rows are missing. The usual gaps are **Errors, Emails, Analytics and Search Console**.
3. Set up env vars per service (`DATABASE_URL`, `RESEND_API_KEY`, `PADDLE_*`, `SENTRY_DSN`, `GOOGLE_CLIENT_ID/SECRET`) in a secret manager or the host's env settings. Never commit them; validate at startup.
4. Pre-launch checklist from the table: domain on Cloudflare pointed at Vercel; OAuth redirect URIs set for production; Resend domain verified (SPF/DKIM); Paddle webhooks to the backend; Sentry DSN in both client and server; Umami script on every page; sitemap submitted in Search Console.

## Don't

- Don't spend days choosing between equivalents; the default is fine until a real constraint shows up.
- Don't pair MongoDB with relational-heavy data (many joins, strict transactions); use Postgres there.
- Don't use Stripe directly for a solo global SaaS unless you're ready to handle sales tax; that's what a merchant of record is for.

Related skills: `setup-deploy`, `deployment-patterns`, `prisma-patterns`, `nextjs-turbopack`, `seo`, `emails`, `analytics`, `security-review`.
