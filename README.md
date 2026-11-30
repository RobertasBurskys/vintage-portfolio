# LIUSTRA — first website release

A minimalist editorial antiques archive built with Next.js App Router, TypeScript and Supabase. Designed for deployment on Vercel.

## Included
- Public homepage and collection directory
- Individual collection pages and item detail pages
- About and contact pages
- Supabase email/password admin sign-in
- Admin dashboard to create, edit, publish and delete collections and objects
- Object main-image and gallery uploads to Supabase Storage; collection previews use object photos
- Featured objects on homepage
- Responsive luxury editorial styling

## 1. Requirements
- Node.js 20.9+
- A Supabase project
- A GitHub repository
- A Vercel account

## 2. Configure Supabase
1. Open your Supabase project → SQL Editor.
2. Run the SQL files in `supabase/migrations/` in filename order. For an existing installation, run any migration that has not yet been applied, including `002_grant_api_table_permissions.sql` and `003_grant_profiles_read_for_storage.sql`.
3. In Authentication → Providers, enable Email.
4. Disable public sign-ups in Authentication settings.
5. In Authentication → Users, create/invite the admin account you want to use.
6. Copy the project URL and the publishable/anon key from Project Settings → API.

The starter SQL policies allow any authenticated Supabase user to manage content. This is safe only while public sign-ups are disabled and you control who can create Auth users. If the project already has other users, add a dedicated admin-role table and policies before launch.

## 3. Run locally
```bash
cp .env.example .env.local
```
Fill in:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_SITE_URL=https://liustra.ru`

Then:
```bash
npm install
npm run dev
```
Open http://localhost:3000.

## 4. Deploy to Vercel
1. Push this folder to a new GitHub repository (e.g. `liustra-ru`).
2. In Vercel choose **Add New → Project**, import that repository.
3. Framework preset: Next.js (detected automatically).
4. Add the three environment variables from `.env.local` in Vercel Project Settings → Environment Variables. Do not commit `.env.local`.
5. Deploy.
6. In Vercel → Project → Settings → Domains, add `liustra.ru` and `www.liustra.ru` if desired.
7. At your domain registrar, set the DNS records exactly as Vercel instructs. Do not change mail-related MX records.
8. In Supabase → Authentication → URL Configuration, set Site URL to `https://liustra.ru` and add `https://liustra.ru/**` and your Vercel preview URL patterns to Redirect URLs if needed.

## 5. Add your first content
1. Visit `/admin` on the deployed site.
2. Sign in using the Supabase Auth admin user.
3. Create a collection and publish it.
4. Create objects in the collection and upload their main and gallery images directly from your device.
5. Mark selected objects as featured to show them on the homepage.

## Notes / next iteration
- The admin form uploads object main images and multiple gallery images to Supabase Storage through a same-origin resumable-upload proxy. Collection cards display up to four images from their objects. JPEG, PNG, WebP, and AVIF files up to 15 MB are supported. The deployment must allow request bodies of at least 6 MB for Supabase's TUS upload protocol.
- The contact form currently opens the visitor's email application. Connect an email provider or add a server-side enquiry table/API before relying on it for enquiries.
- Current admin RLS trusts all authenticated users. If the existing Supabase project has users beyond the single administrator, implement a role/allowlist check before deploying.
- Add rate limiting, image transformations, metadata per item, sitemap/robots, and automated tests before a high-traffic production launch.
