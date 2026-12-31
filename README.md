# Ebook showcase
Visitors browse here and buy on external sites. No payments are collected.
## Setup
1. In the Supabase SQL Editor run, in order and once each: schema.sql, 002.sql, 003.sql. Already ran the first two? Run only 003.sql (it deletes the old purchases table).
2. Copy .env.example to .env and add the Supabase URL and anon key.
3. `npm install && npm run dev`, register at /admin, then run the `update profiles` line at the end of schema.sql.
4. Supabase > Authentication: enable social providers and manual linking; add your /account URL to Redirect URLs.
## Deploy
- Vercel: framework Vite, set the two VITE_ variables.
- Render backend (optional, only a health check): root `server`, build `pip install -r requirements.txt`, start `uvicorn main:app --host 0.0.0.0 --port $PORT`, set FRONTEND_URL.
"# ebook-cm123" 
