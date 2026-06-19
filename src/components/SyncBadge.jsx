import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../context/AppContext';

export default function SyncBadge() {
  const { syncing, syncError } = useApp();
  const configured = Boolean(
    import.meta.env.VITE_JSONBIN_BIN_ID && import.meta.env.VITE_JSONBIN_API_KEY
  );

  if (!configured) {
    return (
      <span className="flex items-center gap-1 text-xs px-2 py-1 rounded-full"
        style={{ background: 'rgba(232,168,56,0.15)', color: '#E8A838' }}>
        ⚠️ Local only
      </span>
    );
  }

  return (
    <AnimatePresence mode="wait">
      {syncError ? (
        <motion.span key="err"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="flex items-center gap-1 text-xs px-2 py-1 rounded-full"
          style={{ background: 'rgba(224,92,101,0.12)', color: '#E05C65' }}>
          ⚠️ Sync error
        </motion.span>
      ) : syncing ? (
        <motion.span key="sync"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="flex items-center gap-1 text-xs px-2 py-1 rounded-full"
          style={{ background: 'rgba(26,143,127,0.1)', color: 'var(--color-teal)' }}>
          <motion.span
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
            style={{ display: 'inline-block' }}>↻</motion.span>
          Syncing…
        </motion.span>
      ) : (
        <motion.span key="ok"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="flex items-center gap-1 text-xs px-2 py-1 rounded-full"
          style={{ background: 'rgba(26,143,127,0.1)', color: 'var(--color-teal)' }}>
          ☁️ Saved
        </motion.span>
      )}
    </AnimatePresence>
  );
}
