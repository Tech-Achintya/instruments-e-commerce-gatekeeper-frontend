# Octave Room frontend

Angular 21 storefront for the Octave Room gateway demo. See the
[project README](../README.md) for the full setup, gateway route configuration
and deployment steps.

```powershell
npm install
npm start        # http://localhost:4200
npm run build    # dist/frontend/browser
```

`scripts/set-env.mjs` regenerates `src/environments/environment.ts` from `.env`
before `start` and `build`. Set `GATEWAY_BASE_URL` and `TENANT_SLUG` in `.env`
(or in Vercel's environment variables).
