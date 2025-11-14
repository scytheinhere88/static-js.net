# 🚀 Static-JS Panel - Panduan Deploy

## Persiapan Sebelum Deploy

### 1. Environment Variables
Aplikasi ini butuh 2 environment variables:

```
VITE_SUPABASE_URL=https://ykxgewlxqeooilwukzmb.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlreGdld2x4cWVvb2lsd3Vrem1iIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMwOTYxMDQsImV4cCI6MjA3ODY3MjEwNH0.zKfYGRnX6RMMO60LD-gGydE9a1Q4jdQM4Jg8107Yq_E
```

**PENTING:** Jangan commit file `.env` ke repository public!

---

## Metode 1: Deploy ke Vercel (RECOMMENDED)

### Langkah Deploy:

#### A. Via GitHub (Auto Deploy)

1. **Push ke GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/USERNAME/REPO-NAME.git
   git push -u origin main
   ```

2. **Deploy ke Vercel:**
   - Buka https://vercel.com/signup
   - Sign up dengan GitHub
   - Klik "Add New Project"
   - Import repository kamu
   - Framework Preset: **Vite**
   - Build Command: `npm run build`
   - Output Directory: `dist`

3. **Tambah Environment Variables:**
   - Klik "Environment Variables"
   - Tambahkan:
     - `VITE_SUPABASE_URL` = `https://ykxgewlxqeooilwukzmb.supabase.co`
     - `VITE_SUPABASE_ANON_KEY` = (copy dari atas)

4. **Klik "Deploy"** → Selesai! 🎉

#### B. Via Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# Tambah environment variables
vercel env add VITE_SUPABASE_URL
vercel env add VITE_SUPABASE_ANON_KEY

# Deploy production
vercel --prod
```

---

## Metode 2: Deploy ke Netlify

### Via Netlify Drop (Paling Mudah)

1. **Build project:**
   ```bash
   npm run build
   ```

2. **Buka:** https://app.netlify.com/drop

3. **Drag folder `dist`** ke halaman

4. **Setting Environment Variables:**
   - Buka Site Settings → Environment Variables
   - Tambah `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`
   - Klik "Trigger Deploy"

### Via Netlify CLI

```bash
# Install Netlify CLI
npm i -g netlify-cli

# Login
netlify login

# Deploy
netlify deploy

# Deploy production
netlify deploy --prod
```

### Via GitHub (Auto Deploy)

1. Push ke GitHub (sama seperti Vercel)
2. Buka https://app.netlify.com
3. Klik "Add new site" → "Import from Git"
4. Pilih repository
5. Build command: `npm run build`
6. Publish directory: `dist`
7. Tambah environment variables
8. Deploy!

---

## Metode 3: Deploy ke Cloudflare Pages

1. **Push ke GitHub** (jika belum)

2. **Deploy:**
   - Buka https://dash.cloudflare.com
   - Pilih "Pages" → "Create a project"
   - Connect ke GitHub repository
   - Build command: `npm run build`
   - Build output: `dist`
   - Environment variables:
     - `VITE_SUPABASE_URL`
     - `VITE_SUPABASE_ANON_KEY`

3. **Klik "Save and Deploy"**

---

## Custom Domain

### Vercel:
1. Dashboard → Project → Settings → Domains
2. Tambah domain kamu
3. Update DNS:
   ```
   Type: CNAME
   Name: @
   Value: cname.vercel-dns.com
   ```

### Netlify:
1. Site Settings → Domain Management → Add Custom Domain
2. Update DNS:
   ```
   Type: CNAME
   Name: @
   Value: [your-site].netlify.app
   ```

### Cloudflare Pages:
1. Custom Domains → Set up a custom domain
2. DNS auto-configured (jika pakai Cloudflare DNS)

---

## Troubleshooting

### Build Error:
```bash
# Clear cache dan rebuild
rm -rf node_modules dist
npm install
npm run build
```

### Environment Variables tidak terbaca:
- Pastikan prefix `VITE_` di semua env variables
- Rebuild setelah tambah env vars
- Clear cache browser

### Supabase Connection Error:
- Cek SUPABASE_URL dan ANON_KEY sudah benar
- Pastikan Supabase project masih aktif
- Cek RLS policies sudah di-enable

---

## Testing Setelah Deploy

1. **Buka URL deployed**
2. **Sign up akun baru**
3. **Test fitur:**
   - ✅ Login/Register
   - ✅ Tambah domain
   - ✅ Kelola modul
   - ✅ Generate code
   - ✅ Monitoring logs

---

## URL Penting

- **Aplikasi (local):** http://localhost:5173
- **Supabase Dashboard:** https://supabase.com/dashboard/project/ykxgewlxqeooilwukzmb
- **API Endpoint:** https://ykxgewlxqeooilwukzmb.supabase.co/functions/v1/validate-api-key

---

## Support

Jika ada masalah:
1. Cek console browser (F12)
2. Cek logs di platform hosting
3. Cek Supabase logs di dashboard

**Aplikasi sudah production-ready dan siap di-deploy!** 🚀
