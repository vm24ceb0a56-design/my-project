---
name: startup-raise
description: Take a startup from idea to investor meetings — competitor weak points, business plan, investor shortlist, pitch deck, personalized outreach drafts, follow-ups and call prep, in order, with approval before anything is sent. Use when the user wants to raise money, find investors for an idea, or run a whole fundraise. For a single piece (one email, one deck) use investor-outreach or investor-materials directly.
metadata:
  source: Workflow idea from @laeshaai's Instagram reel Dg_DHEBz4eD about the "seed-skill" repo. Written from scratch; that repo was not installed, read or copied.
---

# Startup raise

Run the steps in order. Save each result in `raise/` in the user's project so later steps reuse the same facts. If the user already has a step's output, check it and move on.

## 0. Intake
Get: the idea in one sentence, who pays and how much, traction so far, team, country, amount wanted and what it buys. Ask only for what is missing. Never invent traction, revenue, customers or team credentials; write "none yet".

## 1. Competitors → `raise/competitors.md`
Use `market-research`. Find 3–6 real competitors with price, rating and link. Read their low-star reviews and list repeated complaints with a source for each. Finish with the one gap this startup can own. If nothing supports a gap, say so before going further.

## 2. Plan → `raise/plan.md`
One or two pages: problem, customer, solution, pricing, how customers are reached, 18-month milestones, costs, amount to raise. Label every number **sourced**, **from the founder** or **assumption**.

Check that venture money fits. If the business can't plausibly grow very large, say so and compare grants, angels, revenue-based finance and bootstrapping.

## 3. Investors → `raise/investors.csv`
Columns: `name, firm, stage, check_size, relevant_investment, why_fit, source_url, contact_route, score, status`.

- Every row is a real person or firm with a working source showing they invest at this stage and in this field. Leave unknown cells blank.
- Score out of 100: field 35, stage 25, check size 20, location 10, warm route 10.
- Drop anyone backing a direct competitor. Aim for 20–30 good fits, not hundreds.
- Contact routes must be published by the investor (site form, listed email) or a mutual introduction. Never guess or scrape personal addresses.

## 4. Deck → `raise/deck.*`
Use `investor-materials`. About 10 slides: problem, solution, why now, market, product, traction, business model, competition, team, ask. Numbers must match `plan.md`.

## 5. Outreach → `raise/outreach.md`
Use `investor-outreach`. Under 120 words each: why this investor (a specific, checked fact), what the company does, best proof, one clear ask. Add up to two follow-ups, about a week apart, each with something new.

**Drafts only by default.** Show the user the full text and recipient of every message. Send only messages they have explicitly approved, in small batches, from their own account. A general "go ahead and raise money" is not approval to email people. Stop at any "no" or unsubscribe.

## 6. Replies and calls → `raise/call-<name>.md`
Track status in `investors.csv`. Per call: investor background, likely hard questions with honest answers, questions to ask them, next step. Use `negotiation` for terms.

## Limits
- Securities rules apply to raising money, and public or mass solicitation is restricted in many countries. Tell the user to have a lawyer check the plan before outreach and any SAFE or term sheet before signing.
- Do not promise a result. Most cold emails get no reply; warm introductions do better.

## Finish
Report which steps are done, the top 5 investors and why, every assumption that needs the founder's check, and the next action.
