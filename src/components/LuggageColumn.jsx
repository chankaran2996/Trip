import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useApp } from '../context/AppContext';
import DraggableItem from './DraggableItem';

const LUGGAGE_COLORS = ['#1A8F7F', '#E8A838', '#E05C65', '#5B7FDB', '#7C6FAF', '#4A7C6F'];

export default function LuggageColumn({ luggage, items, tripId, allLuggage }) {
  const { dispatch } = useApp();
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(luggage.name);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [addingItem, setAddingItem] = useState(false);
  const [newItemName, setNewItemName] = useState('');

  const isVirtual = luggage.id === 'unassigned';

  const { setNodeRef, isOver } = useDroppable({
    id: isVirtual ? 'luggage-unassigned' : `luggage-${luggage.id}`,
  });

  const accentColor = luggage.color || 'rgba(44,62,80,0.4)';

  const saveName = () => {
    if (editName.trim() && !isVirtual) {
      dispatch({ type: 'UPDATE_LUGGAGE', payload: { tripId, luggageId: luggage.id, data: { name: editName.trim() } } });
    }
    setIsEditing(false);
  };

  const addItem = () => {
    if (!newItemName.trim()) return;
    dispatch({
      type: 'ADD_ITEM',
      payload: { tripId, name: newItemName.trim(), luggageId: isVirtual ? null : luggage.id },
    });
    setNewItemName('');
    setAddingItem(false);
  };

  const deleteLuggage = () => {
    if (!isVirtual) {
      dispatch({ type: 'DELETE_LUGGAGE', payload: { tripId, luggageId: luggage.id } });
    }
  };

  const packed = items.filter((i) => i.status === 'packed' || i.status === 'taken').length;
  const pct = items.length ? Math.round((packed / items.length) * 100) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.93 }}
      layout
      className="rounded-2xl border flex flex-col overflow-hidden"
      style={{
        background: isOver ? 'rgba(26,143,127,0.04)' : '#fff',
        borderColor: isOver ? 'var(--color-teal)' : 'rgba(44,62,80,0.12)',
        minWidth: 0,
        transition: 'border-color 0.2s, background 0.2s',
      }}
    >
      {/* Color bar */}
      <div className="h-1.5" style={{ background: accentColor }} />

      {/* Header */}
      <div className="px-4 pt-3 pb-2">
        <div className="flex items-center gap-2">
          {isEditing && !isVirtual ? (
            <input
              autoFocus
              className="flex-1 text-sm font-bold border-b-2 outline-none bg-transparent"
              style={{ borderColor: accentColor, color: 'var(--color-slate)', fontFamily: 'Syne, sans-serif' }}
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              onBlur={saveName}
              onKeyDown={(e) => { if (e.key === 'Enter') saveName(); if (e.key === 'Escape') setIsEditing(false); }}
            />
          ) : (
            <button
              onClick={() => !isVirtual && setIsEditing(true)}
              className="flex-1 text-left text-sm font-bold truncate"
              style={{ fontFamily: 'Syne, sans-serif', color: 'var(--color-slate)', cursor: isVirtual ? 'default' : 'pointer' }}
              title={isVirtual ? '' : 'Click to rename'}
            >
              {isVirtual ? '📦' : '🧳'} {luggage.name}
            </button>
          )}

          {!isVirtual && (
            <div className="relative">
              <button
                onClick={() => setShowColorPicker(!showColorPicker)}
                className="w-5 h-5 rounded-full border-2 border-white shadow-sm flex-shrink-0"
                style={{ background: accentColor }}
                title="Change color"
              />
              <AnimatePresence>
                {showColorPicker && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: -4 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="absolute top-7 right-0 bg-white rounded-xl p-2 shadow-xl border z-20 flex gap-1.5"
                    style={{ borderColor: 'rgba(44,62,80,0.1)' }}
                  >
                    {LUGGAGE_COLORS.map((c) => (
                      <button
                        key={c}
                        onClick={() => {
                          dispatch({ type: 'UPDATE_LUGGAGE', payload: { tripId, luggageId: luggage.id, data: { color: c } } });
                          setShowColorPicker(false);
                        }}
                        className="w-5 h-5 rounded-full hover:scale-110 transition-transform"
                        style={{ background: c, border: c === accentColor ? '2px solid #2C3E50' : '2px solid white', boxShadow: '0 1px 4px rgba(0,0,0,0.15)' }}
                      />
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {!isVirtual && (
            <button
              onClick={deleteLuggage}
              className="w-6 h-6 flex items-center justify-center text-xs rounded-lg hover:bg-red-50 flex-shrink-0"
              style={{ color: 'rgba(44,62,80,0.35)' }}
              title="Remove bag"
            >✕</button>
          )}
        </div>

        {/* Mini progress */}
        <div className="mt-2">
          <div className="flex justify-between text-xs mb-1" style={{ color: 'rgba(44,62,80,0.5)' }}>
            <span>{items.length} items</span>
            <span>{pct}%</span>
          </div>
          <div className="h-1 rounded-full overflow-hidden" style={{ background: 'rgba(44,62,80,0.08)' }}>
            <motion.div
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.5 }}
              className="h-full rounded-full"
              style={{ background: accentColor }}
            />
          </div>
        </div>
      </div>

      {/* Drop zone */}
      <div
        ref={setNodeRef}
        className="flex-1 px-3 pb-3 overflow-y-auto"
        style={{ minHeight: 80 }}
      >
        <SortableContext
          items={items.map((i) => i.id)}
          strategy={verticalListSortingStrategy}
        >
          <AnimatePresence>
            {items.map((item) => (
              <DraggableItem
                key={item.id}
                item={item}
                tripId={tripId}
                luggage={allLuggage}
              />
            ))}
          </AnimatePresence>
        </SortableContext>

        {items.length === 0 && (
          <div
            className="text-center py-6 text-xs rounded-xl border-2 border-dashed"
            style={{ color: 'rgba(44,62,80,0.3)', borderColor: 'rgba(44,62,80,0.12)' }}
          >
            Drop items here
          </div>
        )}
      </div>

      {/* Add item to this bag */}
      <div className="px-3 pb-3">
        <AnimatePresence>
          {addingItem ? (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="flex gap-1.5"
            >
              <input
                autoFocus
                className="flex-1 text-xs border rounded-lg px-2 py-1.5 outline-none"
                style={{ borderColor: 'rgba(44,62,80,0.2)' }}
                placeholder="Item name..."
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') addItem(); if (e.key === 'Escape') setAddingItem(false); }}
              />
              <button
                onClick={addItem}
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-white"
                style={{ background: accentColor }}
              >Add</button>
              <button
                onClick={() => setAddingItem(false)}
                className="px-2 py-1.5 rounded-lg text-xs"
                style={{ background: 'rgba(44,62,80,0.08)' }}
              >✕</button>
            </motion.div>
          ) : (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setAddingItem(true)}
              className="w-full py-1.5 rounded-lg text-xs font-medium border border-dashed"
              style={{ borderColor: accentColor, color: accentColor, background: 'transparent' }}
            >
              + Add item to this bag
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
