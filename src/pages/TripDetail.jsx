import { useState, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  DragOverlay,
} from '@dnd-kit/core';
import { arrayMove, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useApp } from '../context/AppContext';
import LuggageColumn from '../components/LuggageColumn';
import DraggableItem from '../components/DraggableItem';

const CATEGORIES = ['General', 'Clothing', 'Electronics', 'Toiletries', 'Documents', 'Medicines', 'Food', 'Accessories'];
const LUGGAGE_COLORS = ['#1A8F7F', '#E8A838', '#E05C65', '#5B7FDB', '#7C6FAF', '#4A7C6F'];

const STATUS_CONFIG = {
  unpacked: { label: 'Unpacked', emoji: '📦', color: '#E05C65' },
  packed:   { label: 'Packed',   emoji: '✅', color: '#1A8F7F' },
  taken:    { label: 'Taken',    emoji: '🎒', color: '#E8A838' },
};

const tabVariants = {
  hidden: { opacity: 0, x: 20 },
  visible: { opacity: 1, x: 0, transition: { type: 'spring', stiffness: 300, damping: 30 } },
  exit: { opacity: 0, x: -20, transition: { duration: 0.15 } },
};

export default function TripDetail({ tripId, onBack }) {
  const { state, dispatch } = useApp();
  const trip = state.trips.find((t) => t.id === tripId);
  const [tab, setTab] = useState('luggage'); // luggage | all
  const [showAddLuggage, setShowAddLuggage] = useState(false);
  const [newLuggageName, setNewLuggageName] = useState('');
  const [newLuggageColor, setNewLuggageColor] = useState(LUGGAGE_COLORS[0]);
  const [showAddItem, setShowAddItem] = useState(false);
  const [newItem, setNewItem] = useState({ name: '', category: 'General', luggageId: 'none', quantity: 1 });
  const [activeId, setActiveId] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const scrollRef = useRef(null);
  const { scrollY } = useScroll({ container: scrollRef });
  const headerOpacity = useTransform(scrollY, [0, 60], [1, 0.95]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } })
  );

  if (!trip) return null;

  const allItems = trip.items;
  const allLuggage = trip.luggage;

  const filteredItems = allItems.filter((item) => {
    const statusOk = filterStatus === 'all' || item.status === filterStatus;
    const catOk = filterCategory === 'all' || item.category === filterCategory;
    return statusOk && catOk;
  });

  const stats = {
    total: allItems.length,
    unpacked: allItems.filter((i) => i.status === 'unpacked').length,
    packed: allItems.filter((i) => i.status === 'packed').length,
    taken: allItems.filter((i) => i.status === 'taken').length,
  };
  const pct = stats.total ? Math.round(((stats.packed + stats.taken) / stats.total) * 100) : 0;

  const addLuggage = () => {
    if (!newLuggageName.trim()) return;
    dispatch({
      type: 'ADD_LUGGAGE',
      payload: { tripId, name: newLuggageName.trim(), color: newLuggageColor },
    });
    setNewLuggageName('');
    setShowAddLuggage(false);
  };

  const addItem = () => {
    if (!newItem.name.trim()) return;
    dispatch({
      type: 'ADD_ITEM',
      payload: {
        tripId,
        name: newItem.name.trim(),
        category: newItem.category,
        luggageId: newItem.luggageId === 'none' ? null : newItem.luggageId,
        quantity: newItem.quantity,
      },
    });
    setNewItem({ name: '', category: 'General', luggageId: 'none', quantity: 1 });
    setShowAddItem(false);
  };

  const handleDragStart = ({ active }) => setActiveId(active.id);

  const handleDragEnd = ({ active, over }) => {
    setActiveId(null);
    if (!over) return;

    const activeItem = allItems.find((i) => i.id === active.id);
    if (!activeItem) return;

    // Dropped on a luggage droppable zone
    if (over.id.startsWith('luggage-')) {
      const targetLuggageId = over.id.replace('luggage-', '');
      dispatch({
        type: 'MOVE_ITEM_TO_LUGGAGE',
        payload: { tripId, itemId: active.id, luggageId: targetLuggageId },
      });
      return;
    }

    // Reorder within the same list
    if (active.id !== over.id) {
      const oldIdx = allItems.findIndex((i) => i.id === active.id);
      const newIdx = allItems.findIndex((i) => i.id === over.id);
      if (oldIdx !== -1 && newIdx !== -1) {
        dispatch({
          type: 'REORDER_ITEMS',
          payload: { tripId, items: arrayMove(allItems, oldIdx, newIdx) },
        });
      }
    }
  };

  const activeItem = activeId ? allItems.find((i) => i.id === activeId) : null;

  const usedCategories = [...new Set(allItems.map((i) => i.category))];

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--color-sand)' }}>
      {/* Sticky header */}
      <motion.header
        style={{ opacity: headerOpacity }}
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{ background: 'rgba(245,240,232,0.92)', borderColor: 'rgba(26,143,127,0.15)' }}
      >
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onBack}
            className="w-9 h-9 flex items-center justify-center rounded-xl"
            style={{ background: 'rgba(44,62,80,0.08)', color: 'var(--color-slate)' }}
          >
            ←
          </motion.button>

          <div className="flex-1 min-w-0">
            <h1 className="font-bold text-lg truncate leading-tight" style={{ fontFamily: 'Syne, sans-serif', color: 'var(--color-slate)' }}>
              {trip.name}
            </h1>
            {(trip.destination || trip.date) && (
              <p className="text-xs truncate" style={{ color: 'var(--color-moss)' }}>
                {trip.destination && `📍 ${trip.destination}`}
                {trip.destination && trip.date && ' · '}
                {trip.date && `📅 ${new Date(trip.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`}
              </p>
            )}
          </div>

          <div className="text-right flex-shrink-0">
            <div className="text-sm font-bold" style={{ color: 'var(--color-teal)', fontFamily: 'Syne, sans-serif' }}>{pct}%</div>
            <div className="text-xs" style={{ color: 'rgba(44,62,80,0.5)' }}>packed</div>
          </div>
        </div>

        {/* Overall progress */}
        <div className="px-4 pb-3">
          <div className="h-1.5 rounded-full overflow-hidden max-w-6xl mx-auto" style={{ background: 'rgba(44,62,80,0.08)' }}>
            <motion.div
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="h-full rounded-full"
              style={{ background: pct === 100 ? 'var(--color-teal)' : 'linear-gradient(90deg, var(--color-teal), var(--color-amber))' }}
            />
          </div>
        </div>
      </motion.header>

      <main ref={scrollRef} className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-4 py-6">
          {/* Stats row */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-4 gap-2 mb-6"
          >
            {[
              { label: 'Total', value: stats.total, emoji: '📋', color: 'var(--color-slate)' },
              { label: 'Unpacked', value: stats.unpacked, emoji: '📦', color: '#E05C65' },
              { label: 'Packed', value: stats.packed, emoji: '✅', color: '#1A8F7F' },
              { label: 'Taken', value: stats.taken, emoji: '🎒', color: '#E8A838' },
            ].map((s) => (
              <div key={s.label} className="rounded-xl p-3 text-center" style={{ background: '#fff', border: '1px solid rgba(44,62,80,0.08)' }}>
                <div className="text-lg mb-0.5">{s.emoji}</div>
                <div className="text-xl font-bold" style={{ fontFamily: 'Syne, sans-serif', color: s.color }}>{s.value}</div>
                <div className="text-xs" style={{ color: 'rgba(44,62,80,0.5)' }}>{s.label}</div>
              </div>
            ))}
          </motion.div>

          {/* Action buttons */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex flex-wrap gap-2 mb-6"
          >
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setShowAddLuggage(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white shadow-sm"
              style={{ background: 'var(--color-teal)' }}
            >
              🧳 Add Bag
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setShowAddItem(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold"
              style={{ background: 'rgba(232,168,56,0.15)', color: 'var(--color-amber)', border: '1px solid rgba(232,168,56,0.3)' }}
            >
              + Add Item
            </motion.button>

            {/* Tab switch */}
            <div className="ml-auto flex rounded-xl overflow-hidden border" style={{ borderColor: 'rgba(44,62,80,0.12)', background: '#fff' }}>
              {[['luggage', '🧳 By Bag'], ['all', '📋 All Items']].map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setTab(key)}
                  className="px-3 py-2 text-xs font-semibold transition-colors"
                  style={{
                    background: tab === key ? 'var(--color-teal)' : 'transparent',
                    color: tab === key ? '#fff' : 'var(--color-moss)',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </motion.div>

          {/* Add Luggage Form */}
          <AnimatePresence>
            {showAddLuggage && (
              <motion.div
                initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                animate={{ opacity: 1, height: 'auto', marginBottom: 24 }}
                exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                className="rounded-2xl border p-4 overflow-hidden"
                style={{ background: '#fff', borderColor: 'rgba(26,143,127,0.2)' }}
              >
                <h3 className="text-sm font-bold mb-3" style={{ fontFamily: 'Syne, sans-serif' }}>New Bag / Luggage</h3>
                <div className="flex flex-wrap gap-2 mb-3">
                  <input
                    autoFocus
                    className="flex-1 min-w-40 border rounded-xl px-3 py-2 text-sm outline-none"
                    style={{ borderColor: 'rgba(44,62,80,0.2)' }}
                    placeholder="Bag name (e.g. Main Suitcase)"
                    value={newLuggageName}
                    onChange={(e) => setNewLuggageName(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') addLuggage(); if (e.key === 'Escape') setShowAddLuggage(false); }}
                  />
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {LUGGAGE_COLORS.map((c) => (
                      <button
                        key={c}
                        onClick={() => setNewLuggageColor(c)}
                        className="w-6 h-6 rounded-full transition-transform hover:scale-110"
                        style={{
                          background: c,
                          border: newLuggageColor === c ? '2.5px solid #2C3E50' : '2px solid white',
                          boxShadow: '0 1px 4px rgba(0,0,0,0.15)',
                        }}
                      />
                    ))}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={addLuggage} className="px-4 py-1.5 rounded-xl text-sm font-semibold text-white" style={{ background: 'var(--color-teal)' }}>Add</button>
                  <button onClick={() => setShowAddLuggage(false)} className="px-4 py-1.5 rounded-xl text-sm" style={{ background: 'rgba(44,62,80,0.08)' }}>Cancel</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Add Item Form */}
          <AnimatePresence>
            {showAddItem && (
              <motion.div
                initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                animate={{ opacity: 1, height: 'auto', marginBottom: 24 }}
                exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                className="rounded-2xl border p-4 overflow-hidden"
                style={{ background: '#fff', borderColor: 'rgba(232,168,56,0.3)' }}
              >
                <h3 className="text-sm font-bold mb-3" style={{ fontFamily: 'Syne, sans-serif' }}>Add Item</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-3">
                  <input
                    autoFocus
                    className="col-span-2 border rounded-xl px-3 py-2 text-sm outline-none"
                    style={{ borderColor: 'rgba(44,62,80,0.2)' }}
                    placeholder="Item name *"
                    value={newItem.name}
                    onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                    onKeyDown={(e) => { if (e.key === 'Enter') addItem(); if (e.key === 'Escape') setShowAddItem(false); }}
                  />
                  <select
                    className="border rounded-xl px-3 py-2 text-sm outline-none"
                    style={{ borderColor: 'rgba(44,62,80,0.2)', color: 'var(--color-slate)' }}
                    value={newItem.category}
                    onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                  >
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <select
                    className="border rounded-xl px-3 py-2 text-sm outline-none"
                    style={{ borderColor: 'rgba(44,62,80,0.2)', color: 'var(--color-slate)' }}
                    value={newItem.luggageId}
                    onChange={(e) => setNewItem({ ...newItem, luggageId: e.target.value })}
                  >
                    <option value="none">No bag</option>
                    {allLuggage.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                  </select>
                </div>
                <div className="flex items-center gap-3 mb-3">
                  <label className="text-xs" style={{ color: 'var(--color-moss)' }}>Quantity:</label>
                  <input
                    type="number"
                    min={1}
                    className="border rounded-lg px-2 py-1 text-sm w-16 outline-none"
                    style={{ borderColor: 'rgba(44,62,80,0.2)' }}
                    value={newItem.quantity}
                    onChange={(e) => setNewItem({ ...newItem, quantity: Math.max(1, parseInt(e.target.value) || 1) })}
                  />
                </div>
                <div className="flex gap-2">
                  <button onClick={addItem} className="px-4 py-1.5 rounded-xl text-sm font-semibold text-white" style={{ background: 'var(--color-amber)' }}>Add Item</button>
                  <button onClick={() => setShowAddItem(false)} className="px-4 py-1.5 rounded-xl text-sm" style={{ background: 'rgba(44,62,80,0.08)' }}>Cancel</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* DnD Context wrapping both views */}
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            <AnimatePresence mode="wait">
              {tab === 'luggage' ? (
                <motion.div
                  key="luggage"
                  variants={tabVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                >
                  {allLuggage.length === 0 ? (
                    <div className="text-center py-20 rounded-2xl border-2 border-dashed" style={{ borderColor: 'rgba(44,62,80,0.12)', color: 'var(--color-moss)' }}>
                      <div className="text-5xl mb-3">🧳</div>
                      <p className="font-semibold text-sm" style={{ fontFamily: 'Syne, sans-serif' }}>No bags yet</p>
                      <p className="text-xs mt-1">Add a bag to start organizing your items</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {allLuggage.map((l) => {
                        const luggageItems = allItems.filter((i) => i.luggageId === l.id);
                        return (
                          <LuggageColumn
                            key={l.id}
                            luggage={l}
                            items={luggageItems}
                            tripId={tripId}
                            allLuggage={allLuggage}
                          />
                        );
                      })}

                      {/* Unassigned */}
                      {allItems.some((i) => !i.luggageId) && (
                        <LuggageColumn
                          key="unassigned"
                          luggage={{ id: 'unassigned', name: 'Unassigned', color: 'rgba(44,62,80,0.4)' }}
                          items={allItems.filter((i) => !i.luggageId)}
                          tripId={tripId}
                          allLuggage={allLuggage}
                        />
                      )}
                    </div>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="all"
                  variants={tabVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                >
                  {/* Filters */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    <div className="flex rounded-xl overflow-hidden border" style={{ borderColor: 'rgba(44,62,80,0.12)', background: '#fff' }}>
                      <button
                        onClick={() => setFilterStatus('all')}
                        className="px-3 py-1.5 text-xs font-semibold"
                        style={{ background: filterStatus === 'all' ? 'var(--color-slate)' : 'transparent', color: filterStatus === 'all' ? '#fff' : 'var(--color-moss)' }}
                      >All</button>
                      {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                        <button
                          key={key}
                          onClick={() => setFilterStatus(key)}
                          className="px-3 py-1.5 text-xs font-semibold"
                          style={{ background: filterStatus === key ? cfg.color : 'transparent', color: filterStatus === key ? '#fff' : cfg.color }}
                        >{cfg.emoji} {cfg.label}</button>
                      ))}
                    </div>

                    <select
                      value={filterCategory}
                      onChange={(e) => setFilterCategory(e.target.value)}
                      className="border rounded-xl px-3 py-1.5 text-xs outline-none"
                      style={{ borderColor: 'rgba(44,62,80,0.12)', color: 'var(--color-slate)', background: '#fff' }}
                    >
                      <option value="all">All Categories</option>
                      {usedCategories.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>

                  {filteredItems.length === 0 ? (
                    <div className="text-center py-16 rounded-2xl border-2 border-dashed" style={{ borderColor: 'rgba(44,62,80,0.12)', color: 'var(--color-moss)' }}>
                      <div className="text-4xl mb-2">📋</div>
                      <p className="text-sm font-semibold" style={{ fontFamily: 'Syne, sans-serif' }}>No items</p>
                      <p className="text-xs mt-1">Add items or change your filter</p>
                    </div>
                  ) : (
                    <SortableContext
                      items={filteredItems.map((i) => i.id)}
                      strategy={verticalListSortingStrategy}
                    >
                      <AnimatePresence>
                        {filteredItems.map((item) => (
                          <DraggableItem
                            key={item.id}
                            item={item}
                            tripId={tripId}
                            luggage={allLuggage}
                          />
                        ))}
                      </AnimatePresence>
                    </SortableContext>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Drag overlay */}
            <DragOverlay>
              {activeItem && (
                <div className="rounded-xl border-2 p-3 shadow-xl opacity-90" style={{ background: '#fff', borderColor: 'var(--color-teal)' }}>
                  <span className="text-sm font-medium" style={{ color: 'var(--color-slate)' }}>{activeItem.name}</span>
                </div>
              )}
            </DragOverlay>
          </DndContext>
        </div>
      </main>
    </div>
  );
}
