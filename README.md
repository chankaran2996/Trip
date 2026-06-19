# PackMate — Luggage Packing Tool

A full-featured React + Vite packing organizer. Data syncs across all devices via JSONBin.io (free).

## Quick Start

```bash
npm install
cp .env.example .env
# Fill in your JSONBin credentials in .env
npm run dev
```

## Cloud Sync Setup (JSONBin.io — free)

1. Go to https://jsonbin.io and sign up
2. Click **New Bin**, paste `{"trips":[]}` → Save
3. Copy the **Bin ID** from the URL (e.g. `64abc123...`)
4. Go to **API Keys** → Create key → copy it
5. Edit `.env`:
   ```
   VITE_JSONBIN_BIN_ID=your_bin_id_here
   VITE_JSONBIN_API_KEY=your_api_key_here
   ```

## Deploy to Netlify

1. Push to GitHub
2. Connect repo on netlify.com
3. Add env vars in **Site Settings → Environment Variables**:
   - `VITE_JSONBIN_BIN_ID`
   - `VITE_JSONBIN_API_KEY`
4. Deploy — done! Works on any device.

## Features

- Add trips with destination & date
- Multiple named luggage bags with color tags
- Drag & drop items between bags
- Status checkboxes: Unpacked / Packed / Taken
- Category & quantity per item
- Progress bars per bag and per trip
- All data synced to cloud JSON file
- Offline fallback via local cache
