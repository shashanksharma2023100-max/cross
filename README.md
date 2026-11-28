# CrossxKiller Portfolio ? Vercel deploy folder

Upload the **contents of this folder** to a new GitHub repository, then import that repository in Vercel.

## Vercel settings

- Framework preset: **Other** / static
- Build command: leave empty
- Output directory: leave empty (files are already at the root)

In **Vercel ? Settings ? Environment Variables**, add:

```
PRESENCE_API_URL=https://your-discord-presence-bridge-url
```

That URL points to the always-on `server/presence-server.js` bridge (deployed separately on Render, Railway, Fly.io or a VPS). The bot token must never be added to Vercel or this repository.

If `PRESENCE_API_URL` is missing, the site still works ? the availability badge simply shows a setup message.

## What is included

- `index.html`, `styles.css`, `script.js` ? the complete site
- `assets/` ? 19 optimized thumbnails, 6 creator logos and the owner images
- `api/status.js` ? Vercel serverless status proxy
- `vercel.json`, `.vercelignore` ? deployment config

Original full-resolution uploads and the local Discord bridge are intentionally **not** included.
