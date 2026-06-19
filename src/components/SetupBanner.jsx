import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function SetupBanner() {
  const [open, setOpen] = useState(true);
  const configured = Boolean(
    import.meta.env.VITE_JSONBIN_BIN_ID && import.meta.env.VITE_JSONBIN_API_KEY
  );
  if (configured || !open) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        className="mx-4 mt-4 rounded-2xl border p-4 text-sm"
        style={{ background: '#fff8ed', borderColor: 'rgba(232,168,56,0.4)', color: '#7a5400' }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1">
            <p className="font-bold mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>
              ☁️ Connect cloud storage to sync across devices
            </p>
            <ol className="list-decimal ml-4 space-y-0.5 text-xs" style={{ color: '#a06800' }}>
              <li>Go to <a href="https://jsonbin.io" target="_blank" rel="noreferrer" className="underline font-semibold">jsonbin.io</a> → sign up free</li>
              <li>Click <strong>New Bin</strong>, paste <code className="bg-amber-100 px-1 rounded">{"{"}"trips":[]{"}"}</code> → Save</li>
              <li>Copy the <strong>Bin ID</strong> from the URL bar</li>
              <li>Go to <strong>API Keys</strong> → create a key → copy it</li>
              <li>Create a <code className="bg-amber-100 px-1 rounded">.env</code> file in the project root:</li>
            </ol>
            <pre className="mt-2 text-xs rounded-lg p-3 overflow-x-auto"
              style={{ background: 'rgba(232,168,56,0.12)', color: '#7a5400' }}>
{`VITE_JSONBIN_BIN_ID=your_bin_id_here
VITE_JSONBIN_API_KEY=your_api_key_here`}
            </pre>
            <p className="text-xs mt-2" style={{ color: '#a06800' }}>
              On Netlify: add these as <strong>Environment Variables</strong> in Site Settings → Build &amp; Deploy.
            </p>
          </div>
          <button onClick={() => setOpen(false)}
            className="text-lg leading-none flex-shrink-0 opacity-50 hover:opacity-100">✕</button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
