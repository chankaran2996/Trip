import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';

const STATUS_CONFIG = {
  unpacked: { label: 'Unpacked', emoji: '📦', color: '#E05C65', bg: 'rgba(224,92,101,0.1)' },
  packed:   { label: 'Packed',   emoji: '✅', color: '#1A8F7F', bg: 'rgba(26,143,127,0.1)' },
  taken:    { label: 'Taken',    emoji: '🎒', color: '#E8A838', bg: 'rgba(232,168,56,0.1)' },
};

const CATEGORIES = ['General', 'Clothing', 'Electronics', 'Toiletries', 'Documents', 'Medicines', 'Food', 'Accessories'];

export default function DraggableItem({ item, tripId, luggage }) {
  const { dispatch } = useApp();
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 'auto',
    opacity: isDragging ? 0.7 : 1,
  };

  const statusCfg = STATUS_CONFIG[item.status] || STATUS_CONFIG.unpacked;

  const cycleStatus = () => {
    const order = ['unpacked', 'packed', 'taken'];
    const next = order[(order.indexOf(item.status) + 1) % order.length];
    dispatch({ type: 'UPDATE_ITEM', payload: { tripId, itemId: item.id, data: { status: next } } });
  };

  const deleteItem = (e) => {
    e.stopPropagation();
    dispatch({ type: 'DELETE_ITEM', payload: { tripId, itemId: item.id } });
  };

  const changeLuggage = (luggageId) => {
    dispatch({
      type: 'MOVE_ITEM_TO_LUGGAGE',
      payload: { tripId, itemId: item.id, luggageId: luggageId === 'none' ? null : luggageId },
    });
  };

  const changeCategory = (cat) => {
    dispatch({ type: 'UPDATE_ITEM', payload: { tripId, itemId: item.id, data: { category: cat } } });
  };

  const changeQty = (qty) => {
    const n = Math.max(1, parseInt(qty) || 1);
    dispatch({ type: 'UPDATE_ITEM', payload: { tripId, itemId: item.id, data: { quantity: n } } });
  };

  return (
    <div ref={setNodeRef} style={style}>
      <motion.div
        layout
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="rounded-xl border p-3 mb-2 flex flex-col gap-2"
        style={{
          background: isDragging ? 'rgba(26,143,127,0.04)' : '#fff',
          borderColor: isDragging ? 'var(--color-teal)' : 'rgba(44,62,80,0.1)',
          boxShadow: isDragging ? '0 8px 24px rgba(26,143,127,0.15)' : 'none',
        }}
      >
        {/* Top row */}
        <div className="flex items-center gap-2">
          {/* Drag handle */}
          <button
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing flex-shrink-0 text-gray-300 hover:text-gray-500 p-1 rounded touch-none"
            title="Drag to reorder"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
              <circle cx="4" cy="3" r="1.5" />
              <circle cx="10" cy="3" r="1.5" />
              <circle cx="4" cy="7" r="1.5" />
              <circle cx="10" cy="7" r="1.5" />
              <circle cx="4" cy="11" r="1.5" />
              <circle cx="10" cy="11" r="1.5" />
            </svg>
          </button>

          {/* Name */}
          <span className="flex-1 text-sm font-medium truncate" style={{ color: 'var(--color-slate)' }}>
            {item.name}
          </span>

          {/* Qty */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => changeQty(item.quantity - 1)}
              className="w-5 h-5 rounded text-xs font-bold flex items-center justify-center"
              style={{ background: 'rgba(44,62,80,0.08)', color: 'var(--color-slate)' }}
            >−</button>
            <span className="text-xs w-4 text-center font-semibold" style={{ color: 'var(--color-slate)' }}>
              {item.quantity}
            </span>
            <button
              onClick={() => changeQty(item.quantity + 1)}
              className="w-5 h-5 rounded text-xs font-bold flex items-center justify-center"
              style={{ background: 'rgba(44,62,80,0.08)', color: 'var(--color-slate)' }}
            >+</button>
          </div>

          {/* Delete */}
          <button
            onClick={deleteItem}
            className="w-6 h-6 flex items-center justify-center rounded-lg text-xs hover:bg-red-50 flex-shrink-0"
            style={{ color: 'rgba(44,62,80,0.35)' }}
          >✕</button>
        </div>

        {/* Bottom row: status, category, luggage */}
        <div className="flex flex-wrap items-center gap-1.5">
          {/* Status cycle button */}
          <motion.button
            whileTap={{ scale: 0.93 }}
            onClick={cycleStatus}
            className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium"
            style={{ background: statusCfg.bg, color: statusCfg.color }}
          >
            {statusCfg.emoji} {statusCfg.label}
          </motion.button>

          {/* Status checkboxes */}
          <div className="flex items-center gap-2">
            {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
              <label key={key} className="flex items-center gap-0.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={item.status === key}
                  onChange={() => dispatch({ type: 'UPDATE_ITEM', payload: { tripId, itemId: item.id, data: { status: key } } })}
                  className="w-3 h-3 rounded"
                  style={{ accentColor: cfg.color }}
                />
                <span className="text-xs" style={{ color: cfg.color }}>{cfg.emoji}</span>
              </label>
            ))}
          </div>

          {/* Category */}
          <select
            value={item.category}
            onChange={(e) => changeCategory(e.target.value)}
            className="text-xs border rounded-lg px-1.5 py-1 outline-none ml-auto"
            style={{ borderColor: 'rgba(44,62,80,0.15)', color: 'var(--color-moss)', background: '#fff' }}
            onClick={(e) => e.stopPropagation()}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          {/* Luggage assignment */}
          <select
            value={item.luggageId || 'none'}
            onChange={(e) => changeLuggage(e.target.value)}
            className="text-xs border rounded-lg px-1.5 py-1 outline-none"
            style={{ borderColor: 'rgba(44,62,80,0.15)', color: 'var(--color-slate)', background: '#fff' }}
            onClick={(e) => e.stopPropagation()}
          >
            <option value="none">📦 No bag</option>
            {luggage.map((l) => (
              <option key={l.id} value={l.id}>🧳 {l.name}</option>
            ))}
          </select>
        </div>
      </motion.div>
    </div>
  );
}
