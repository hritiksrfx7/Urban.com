# UrbanCare - Deployment Guide

Structure: `backend/` (Spring Boot, Docker) + `frontend/` (React + Vite)

Order: 1) TiDB database  2) Brevo email  3) GitHub  4) Render backend  5) Vercel frontend  6) Connect CORS

## 1. TiDB Cloud (database)
1. Cluster -> Connect -> note Host, Port (4000), User (`xxxx.root`).
2. Reset Password -> copy the NEW password immediately.
3. SQL Editor -> `CREATE DATABASE IF NOT EXISTS urbancare;`
4. Networking -> allow `0.0.0.0/0` if an IP access list exists.

## 2. Brevo (OTP email - Render free blocks SMTP)
1. Brevo -> SMTP & API -> API Keys -> create key (starts with `xkeysib-`).
2. Senders & IP -> add and VERIFY the sender email (use as MAIL_FROM).

## 3. GitHub (fresh repo)
    cd urban
    git init
    git add .
    git commit -m "UrbanCare fixed"
    git branch -M main
    git remote add origin https://github.com/<you>/<new-repo>.git
    git push -u origin main

## 4. Render (backend)
New -> Web Service -> connect repo.
- Language: Docker
- Root Directory: `backend`
- Dockerfile Path: `./Dockerfile`
- Instance: Free
Environment variables:

| Key | Value |
|---|---|
| DB_HOST | gateway01.ap-southeast-1.prod.aws.tidbcloud.com |
| DB_PORT | 4000 |
| DB_NAME | urbancare |
| DB_SSL_MODE | VERIFY_IDENTITY |
| DB_USERNAME | 3kHswbB6Q4Lcy94.root |
| DB_PASSWORD | (new TiDB password) |
| JWT_SECRET | long random string (32+ chars) |
| ADMIN_EMAIL | admin@urbancare.com |
| ADMIN_PASSWORD | strong password |
| BREVO_API_KEY | xkeysib-... |
| MAIL_FROM | verified Brevo sender |
| CORS_ALLOWED_ORIGINS | https://<your-app>.vercel.app (set after step 5) |

Success log: `HikariPool-1 - Start completed` and `Started UrbancareBackendApplication`.
Test: open `https://<service>.onrender.com/` (403/404 is fine - server is up).

## 5. Vercel (frontend)
Add New -> Project -> same repo.
- Root Directory: `frontend`
- Framework: Vite
- Environment variable: `VITE_API_URL` = `https://<service>.onrender.com` (no trailing slash)
Deploy, copy the Vercel URL.

## 6. Connect
Render -> Environment -> `CORS_ALLOWED_ORIGINS` = Vercel URL (no trailing slash) -> save (auto redeploy).

## Troubleshooting
- Access denied -> wrong DB_PASSWORD/DB_USERNAME: reset password, re-paste, no spaces/quotes.
- Unknown database -> create `urbancare` in TiDB.
- Could not resolve placeholder 'X' -> env var X missing on Render.
- CORS error in browser -> CORS_ALLOWED_ORIGINS must match the Vercel URL exactly.
- OTP mail not arriving -> BREVO_API_KEY set? MAIL_FROM verified in Brevo?
- Free Render sleeps after inactivity (first request ~50s).
- Uploaded images (uploads/ folder) are lost on every Render redeploy/restart (ephemeral disk).
