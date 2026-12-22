# OSMO Realty website

Next.js site with property pages and an enquiry form that saves leads to Supabase.

## Run it

```bash
npm install
npm run dev
```

Checks: `npm test`, `npm run typecheck`, `npm run build`.

## Settings

- `site.config.ts` holds the name, colours, text, areas, contact and licence details.
- `lib/listings.ts` holds the listings. Real listings are hidden until they have an advert `permitNumber`.
- Set `SUPABASE_URL` and `SUPABASE_SECRET_KEY` in Vercel. The secret key is server-only: never commit it or give it a `NEXT_PUBLIC_` name.

## Before launch

1. Add contact, company and licence details, and replace the drawn pictures with photos.
2. Replace the sample listings with real ones that have permit numbers.
3. Have the privacy notice reviewed and check the storage location it names.
4. Add bot protection (Vercel Firewall rate limiting or a CAPTCHA) to `/api/enquiry`.
5. Set `launched: true` in `site.config.ts`.

## New client

1. Copy this repo and edit `site.config.ts`, `lib/listings.ts`, `app/icon.svg` and the wording in `app/about` and `app/privacy`.
2. Create a separate Supabase project and run the files in `supabase/migrations` in order.
3. Create a Vercel project and set the two environment variables.
