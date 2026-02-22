# Dev TODO (Detailed)

- [ ] Install dependencies.
  - Run `pnpm install` in the repo root.

- [ ] Create a Clerk application.
  - Go to the Clerk dashboard and create a new application.
  - Choose the sign-in methods you want (e.g. Email/Password, Google).
  - Note the application’s Publishable key and Secret key from the API Keys page.

- [ ] Configure local environment variables for Clerk.
  - Create or edit `.env.local` in the repo root.
  - Add:
    - `VITE_CLERK_PUBLISHABLE_KEY=pk_test_...`
    - `CLERK_SECRET_KEY=sk_test_...`
  - Restart the dev server after saving the file.

- [ ] Create a Clerk JWT template for Convex.
  - In the Clerk dashboard, open your app.
  - Go to JWT Templates.
  - Create a new template:
    - Name: `convex`
    - Token type: `JWT`
  - Save it and copy the Issuer (issuer URL).

- [ ] Initialize Convex locally.
  - Run `npx convex dev` in the repo root.
  - Follow the prompts to:
    - Log in to Convex if required.
    - Create or select a Convex project.
  - This will:
    - Create the `convex/_generated` folder.
    - Add `VITE_CONVEX_URL=...` to `.env.local`.

- [ ] Connect Convex to Clerk.
  - In the Convex dashboard for your project:
    - Open Settings → Authentication.
    - Set `CLERK_JWT_ISSUER_DOMAIN` to the Clerk JWT template Issuer URL you copied.
  - For local dev, you can also set it in `.env.local`:
    - `CLERK_JWT_ISSUER_DOMAIN=https://...`

- [ ] Verify local auth + data flow.
  - Start the app with `pnpm dev`.
  - Open the app and sign in.
  - Confirm that:
    - The dashboard loads without errors.
    - The initial demo data is seeded on first sign-in.
    - CRUD actions (add/edit/delete) work for a few sections.

- [ ] Set production environment variables.
  - In your hosting provider:
    - `VITE_CLERK_PUBLISHABLE_KEY`
    - `CLERK_SECRET_KEY`
    - `VITE_CONVEX_URL`
  - In the Convex dashboard (production deployment):
    - `CLERK_JWT_ISSUER_DOMAIN`

- [ ] Deploy Convex functions.
  - Run `npx convex deploy` from the repo root once you’re ready to deploy.
