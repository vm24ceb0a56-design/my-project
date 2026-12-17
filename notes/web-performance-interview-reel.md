# Web performance & scaling: points from the "intern" reel

Source: https://www.instagram.com/reel/DgeoWunN1m-/ (@sohail_systems, 2 Dec 2026, 44s).
Format: a skit where a manager asks system questions and the "intern" answers each one.
Taken from a speech-to-text transcript, so a few terms are best-guess corrections (marked *).

## 1. Website is slow
- Optimize images
- Enable lazy loading
- Use a CDN
- Minify assets (JS/CSS)
- Implement caching (browser + server)

## 2. Database queries are slow
- Run `EXPLAIN ANALYZE` on slow queries
- Add appropriate indexes
- Optimize the slow queries
- Eliminate N+1 queries

## 3. Servers crash under heavy traffic
- Rate limiting
- Proper connection pooling*
- Clustering (multiple processes/instances)
- Horizontal scaling

## 4. Sudden traffic spikes (e.g. sale seasons*)
- Caching layer (e.g. Redis*)
- Load balancing
- CDN distribution
- Queue-based processing* (push heavy work to background jobs)

## 5. Deploy without downtime
- Blue-green deployment
- Health checks
- Backward-compatible changes
- Safe DB migrations*
- Automated rollbacks

Punchline: the manager quits and hands the intern the role; intern asks, "Should I take your Jira tickets too?"
