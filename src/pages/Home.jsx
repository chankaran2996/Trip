import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../context/AppContext';
import SyncBadge from '../components/SyncBadge';
import { v4 as uuidv4 } from 'uuid';

const LUGGAGE_COLORS = ['#1A8F7F', '#E8A838', '#E05C65', '#5B7FDB', '#7C6FAF', '#4A7C6F'];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 32 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 260, damping: 22 } },
  exit: { opacity: 0, scale: 0.93, transition: { duration: 0.18 } },
};

export default function Home({ onSelectTrip }) {
  const { state, dispatch } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', destination: '', date: '' });
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const handleAdd = () => {
    if (!form.name.trim()) return;
    dispatch({ type: 'ADD_TRIP', payload: form });
    setForm({ name: '', destination: '', date: '' });
    setShowForm(false);
  };

  const getStats = (trip) => {
    const total = trip.items.length;
    const packed = trip.items.filter((i) => i.status === 'packed' || i.status === 'taken').length;
    const pct = total ? Math.round((packed / total) * 100) : 0;
    return { total, packed, pct };
  };

  return (
    <div className="min-h-screen" style={{ background: 'var(--color-sand)' }}>
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="sticky top-0 z-30 backdrop-blur-md border-b"
        style={{ background: 'rgba(245,240,232,0.92)', borderColor: 'rgba(26,143,127,0.15)' }}
      >
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🧳</span>
            <div>
              <h1 className="text-xl font-bold leading-none" style={{ fontFamily: 'Syne, sans-serif', color: 'var(--color-slate)' }}>
                PackMate
              </h1>
              <p className="text-xs mt-0.5" style={{ color: 'var(--color-moss)' }}>Your travel packing companion</p>
            </div>
          </div>
          <SyncBadge />
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white shadow-md"
            style={{ background: 'var(--color-teal)' }}
          >
            <span className="text-lg leading-none">+</span> New Trip
          </motion.button>
        </div>
      </motion.header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <h2 className="text-3xl md:text-4xl font-extrabold mb-2" style={{ fontFamily: 'Syne, sans-serif', color: 'var(--color-slate)' }}>
            Your Trips
          </h2>
          <p className="text-sm" style={{ color: 'var(--color-moss)' }}>
            {state.trips.length === 0
              ? 'No trips yet — add one to start packing!'
              : `${state.trips.length} trip${state.trips.length > 1 ? 's' : ''} planned`}
          </p>
        </motion.div>

        {/* Add Trip Form */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: -12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -12 }}
              transition={{ type: 'spring', stiffness: 300, damping: 28 }}
              className="mb-8 rounded-2xl p-6 shadow-lg border"
              style={{ background: '#fff', borderColor: 'rgba(26,143,127,0.2)' }}
            >
              <h3 className="text-lg font-bold mb-4" style={{ fontFamily: 'Syne, sans-serif' }}>Add New Trip</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
                <input
                  className="col-span-1 md:col-span-1 rounded-xl border px-3 py-2.5 text-sm outline-none focus:ring-2"
                  style={{ borderColor: 'rgba(44,62,80,0.2)', fontFamily: 'Inter, sans-serif' }}
                  placeholder="Trip name *"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                />
                <input
                  className="rounded-xl border px-3 py-2.5 text-sm outline-none focus:ring-2"
                  style={{ borderColor: 'rgba(44,62,80,0.2)' }}
                  placeholder="Destination"
                  value={form.destination}
                  onChange={(e) => setForm({ ...form, destination: e.target.value })}
                />
                <input
                  type="date"
                  className="rounded-xl border px-3 py-2.5 text-sm outline-none focus:ring-2"
                  style={{ borderColor: 'rgba(44,62,80,0.2)' }}
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                />
              </div>
              <div className="flex gap-2">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleAdd}
                  className="px-5 py-2 rounded-xl text-sm font-semibold text-white"
                  style={{ background: 'var(--color-teal)' }}
                >
                  Add Trip
                </motion.button>
                <button
                  onClick={() => setShowForm(false)}
                  className="px-5 py-2 rounded-xl text-sm font-medium"
                  style={{ background: 'rgba(44,62,80,0.08)', color: 'var(--color-slate)' }}
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Trip List */}
        {state.trips.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-24 rounded-2xl border-2 border-dashed"
            style={{ borderColor: 'rgba(26,143,127,0.25)', color: 'var(--color-moss)' }}
          >
            <div className="text-6xl mb-4">✈️</div>
            <p className="text-lg font-semibold mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>No trips planned</p>
            <p className="text-sm">Click "New Trip" to start organizing your packing</p>
          </motion.div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <AnimatePresence>
              {state.trips.map((trip) => {
                const { total, packed, pct } = getStats(trip);
                return (
                  <motion.div
                    key={trip.id}
                    variants={cardVariants}
                    exit="exit"
                    layout
                    whileHover={{ y: -3, boxShadow: '0 12px 32px rgba(26,143,127,0.12)' }}
                    className="rounded-2xl p-5 border cursor-pointer relative overflow-hidden"
                    style={{ background: '#fff', borderColor: 'rgba(44,62,80,0.1)' }}
                    onClick={() => onSelectTrip(trip.id)}
                  >
                    {/* Color accent */}
                    <div
                      className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl"
                      style={{ background: `linear-gradient(90deg, var(--color-teal), var(--color-amber))` }}
                    />

                    <div className="flex justify-between items-start mt-1">
                      <div className="flex-1 min-w-0">
                        <h3
                          className="font-bold text-lg truncate"
                          style={{ fontFamily: 'Syne, sans-serif', color: 'var(--color-slate)' }}
                        >
                          {trip.name}
                        </h3>
                        {trip.destination && (
                          <p className="text-sm mt-0.5 flex items-center gap-1" style={{ color: 'var(--color-moss)' }}>
                            <span>📍</span> {trip.destination}
                          </p>
                        )}
                        {trip.date && (
                          <p className="text-xs mt-0.5" style={{ color: 'rgba(44,62,80,0.5)' }}>
                            📅 {new Date(trip.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </p>
                        )}
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={(e) => { e.stopPropagation(); setDeleteConfirm(trip.id); }}
                        className="ml-2 w-8 h-8 flex items-center justify-center rounded-lg text-sm hover:bg-red-50"
                        style={{ color: 'rgba(44,62,80,0.4)' }}
                      >
                        🗑️
                      </motion.button>
                    </div>

                    <div className="mt-4">
                      <div className="flex justify-between text-xs mb-1.5" style={{ color: 'var(--color-moss)' }}>
                        <span>{packed}/{total} items packed</span>
                        <span className="font-semibold">{pct}%</span>
                      </div>
                      <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(44,62,80,0.08)' }}>
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
                          className="h-full rounded-full"
                          style={{ background: pct === 100 ? 'var(--color-teal)' : `linear-gradient(90deg, var(--color-teal), var(--color-amber))` }}
                        />
                      </div>
                    </div>

                    <div className="mt-3 flex items-center gap-2 text-xs" style={{ color: 'rgba(44,62,80,0.5)' }}>
                      <span>🧳 {trip.luggage.length} bag{trip.luggage.length !== 1 ? 's' : ''}</span>
                      <span>•</span>
                      <span>📦 {total} item{total !== 1 ? 's' : ''}</span>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </main>

      {/* Delete confirm modal */}
      <AnimatePresence>
        {deleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(44,62,80,0.4)' }}
            onClick={() => setDeleteConfirm(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="rounded-2xl p-6 max-w-sm w-full shadow-xl"
              style={{ background: '#fff' }}
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="font-bold text-lg mb-2" style={{ fontFamily: 'Syne, sans-serif' }}>Delete Trip?</h3>
              <p className="text-sm mb-5" style={{ color: 'var(--color-moss)' }}>
                This will permanently delete the trip and all its items.
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    dispatch({ type: 'DELETE_TRIP', payload: { tripId: deleteConfirm } });
                    setDeleteConfirm(null);
                  }}
                  className="flex-1 py-2 rounded-xl text-sm font-semibold text-white"
                  style={{ background: '#E05C65' }}
                >
                  Delete
                </button>
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="flex-1 py-2 rounded-xl text-sm font-medium"
                  style={{ background: 'rgba(44,62,80,0.08)' }}
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
