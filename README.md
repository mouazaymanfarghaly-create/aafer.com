# AAFER
Next.js starter: public opportunities and private admin CRUD.
## Setup
1. Create a Firebase project. Enable Authentication > Email/Password and Firestore.
2. Copy .env.example to .env.local and fill the web app config values. Install with npm install; run npm run dev.
3. Publish firestore.rules in Firestore Rules (not test mode).
4. In Firebase Authentication create up to five admin accounts. In Firestore create collection admins, document ID = each account's Authentication UID, field active (boolean) = true. Only project owners should do this in Firebase console. To revoke, set active false. Admins cannot grant themselves access.
5. Visit /admin. No public link is shown. All active admins currently have the same opportunity management permissions.
6. Push contents of this folder to GitHub repository root, import in Vercel, add the four NEXT_PUBLIC_FIREBASE_* environment variables from .env.example, deploy. Add your Vercel domain to Firebase Authentication authorized domains. Add custom domain in Vercel project settings.
## Scope
Basic bilingual homepage, category and text search, opportunity detail pages, admin login, create/edit/delete and drafts. Images currently use URLs, not file upload. The logo and hero are temporary placeholders; replace with final assets. No user accounts, notifications, analytics, advanced filters or separate admin permission tiers yet. No real opportunity data is preloaded. The project has not been deployed or build-tested here.
