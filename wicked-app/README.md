# Wicked · LX Desk Guest Booking

## Deploy to Vercel

### 1. Upload to GitHub
- Go to github.com → New repository → call it `wicked-lx-desk`
- Upload all these files (drag and drop the folder)

### 2. Connect to Vercel
- Go to vercel.com → Add New Project
- Import your `wicked-lx-desk` GitHub repo
- Framework preset: **Vite**

### 3. Add environment variables in Vercel
Before clicking Deploy, add these under **Environment Variables**:

| Name | Value |
|------|-------|
| `VITE_SUPABASE_URL` | `https://dmaoxiohraboypsvsevz.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | *(your anon key from Supabase → Settings → API)* |

### 4. Deploy
Click Deploy. Vercel gives you a URL like `wicked-lx-desk.vercel.app`.

Share that URL with your team — no login needed, works on any device.

---

## Local development

```bash
cp .env.example .env
# Edit .env and add your real VITE_SUPABASE_ANON_KEY

npm install
npm run dev
```
