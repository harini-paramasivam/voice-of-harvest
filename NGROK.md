Using the app from other devices (ngrok / public URL)

If you need to open the frontend on another device and have it reach your local backend via a public ngrok URL, add the public ngrok URL to the deployed frontend. Two simple options:

Option A — inject at build time
- Edit `public/index.html` and add a small script before the closing `</head>` that sets `window.__API_BASE__`:

```html
<script>
  // replace with your ngrok public url
  window.__API_BASE__ = 'https://your-ngrok-id.ngrok-free.dev';
</script>
```

Option B — add `/api_base.txt`
- Place a file `public/api_base.txt` containing the public URL (single line, e.g. `https://your-ngrok-id.ngrok-free.dev`). When the frontend loads on other devices it will read `/api_base.txt` and use that URL as the API base.

After adding one of these, rebuild and redeploy the frontend so remote browsers use the public ngrok URL instead of trying to connect to `localhost` on their own device.

Notes
- `sessionStorage.api_base_url_v1` is still used by the app to cache the chosen base per browser session.
- The app also probes `127.0.0.1:4040` for a local ngrok inspector — that only works on the machine running ngrok. For other devices, use one of the options above.
- If you want, I can add a small UI control to show/override the active API base (dev-only).