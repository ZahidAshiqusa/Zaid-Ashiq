# RustDesk Railway Web Server (`/rustdesk`)

This folder is a self-contained **RustDesk Web Server & Rendezvous/Relay Backend** designed to be deployed on **Railway** by setting the Railway service **Root Directory** to `/rustdesk`.

It is completely isolated from the Al-Mumtaz project (`RAILWAY_WHATSAPP_URL`) and connects to the main site's **Web Server** tool (`/iTTools/web-server`) via `RUSTDESKRAILWAY_URL` (or `RUSTDESK_RAILWAY_URL`).

## 1. Deploy on Railway
1. Create a new service in Railway from this repository.
2. Open **Settings → General → Root Directory** and set it to:
   ```text
   /rustdesk
   ```
3. (Optional) Attach a **Railway Volume** mounted at `/data` to persist generated Ed25519 keys (`id_ed25519.pub`) and saved devices across redeployments.
4. Add environment variables in Railway:
   - `ADMIN_USERNAME` (e.g. `admin`)
   - `ADMIN_PASSWORD` (your portal password)
   - `RUSTDESK_API_SECRET` (optional shared secret)
   - `RUSTDESK_HOST` / `RUSTDESK_RELAY` (your public domain or TCP proxy host)
5. Generate a public domain in Railway (**Settings → Networking → Generate Domain**).

## 2. Connect Main Website to Railway
In your main website's environment variables, set:
```env
RUSTDESKRAILWAY_URL=https://your-rustdesk-service.up.railway.app
RUSTDESK_API_SECRET=your_optional_shared_secret
```
(Both `RUSTDESKRAILWAY_URL` and `RUSTDESK_RAILWAY_URL` are supported.)
