import { createContext, useContext, useEffect, useReducer, useState } from 'react';
import { fetchData, saveData, loadCache, defaultData } from '../utils/storage';
import { v4 as uuidv4 } from 'uuid';

const AppContext = createContext(null);

// ─── Reducer (pure, sync) ────────────────────────────────────────────────────

function reducer(state, action) {
  switch (action.type) {
    case 'SET_ALL': return action.payload;

    case 'ADD_TRIP':
      return {
        ...state, trips: [...state.trips, {
          id: uuidv4(),
          name: action.payload.name,
          destination: action.payload.destination || '',
          date: action.payload.date || '',
          createdAt: new Date().toISOString(),
          luggage: [], items: [],
        }],
      };

    case 'DELETE_TRIP':
      return { ...state, trips: state.trips.filter(t => t.id !== action.payload.tripId) };

    case 'UPDATE_TRIP':
      return {
        ...state,
        trips: state.trips.map(t =>
          t.id === action.payload.tripId ? { ...t, ...action.payload.data } : t),
      };

    case 'ADD_LUGGAGE':
      return {
        ...state,
        trips: state.trips.map(t =>
          t.id !== action.payload.tripId ? t : {
            ...t, luggage: [...t.luggage, {
              id: uuidv4(), name: action.payload.name, color: action.payload.color,
            }],
          }),
      };

    case 'DELETE_LUGGAGE':
      return {
        ...state,
        trips: state.trips.map(t =>
          t.id !== action.payload.tripId ? t : {
            ...t,
            luggage: t.luggage.filter(l => l.id !== action.payload.luggageId),
            items: t.items.map(i =>
              i.luggageId === action.payload.luggageId ? { ...i, luggageId: null } : i),
          }),
      };

    case 'UPDATE_LUGGAGE':
      return {
        ...state,
        trips: state.trips.map(t =>
          t.id !== action.payload.tripId ? t : {
            ...t,
            luggage: t.luggage.map(l =>
              l.id === action.payload.luggageId ? { ...l, ...action.payload.data } : l),
          }),
      };

    case 'ADD_ITEM':
      return {
        ...state,
        trips: state.trips.map(t =>
          t.id !== action.payload.tripId ? t : {
            ...t, items: [...t.items, {
              id: uuidv4(),
              name: action.payload.name,
              category: action.payload.category || 'General',
              luggageId: action.payload.luggageId || null,
              quantity: action.payload.quantity || 1,
              status: 'unpacked',
            }],
          }),
      };

    case 'DELETE_ITEM':
      return {
        ...state,
        trips: state.trips.map(t =>
          t.id !== action.payload.tripId ? t : {
            ...t, items: t.items.filter(i => i.id !== action.payload.itemId),
          }),
      };

    case 'UPDATE_ITEM':
      return {
        ...state,
        trips: state.trips.map(t =>
          t.id !== action.payload.tripId ? t : {
            ...t,
            items: t.items.map(i =>
              i.id === action.payload.itemId ? { ...i, ...action.payload.data } : i),
          }),
      };

    case 'MOVE_ITEM_TO_LUGGAGE':
      return {
        ...state,
        trips: state.trips.map(t =>
          t.id !== action.payload.tripId ? t : {
            ...t,
            items: t.items.map(i =>
              i.id === action.payload.itemId ? { ...i, luggageId: action.payload.luggageId } : i),
          }),
      };

    case 'REORDER_ITEMS':
      return {
        ...state,
        trips: state.trips.map(t =>
          t.id === action.payload.tripId ? { ...t, items: action.payload.items } : t),
      };

    default: return state;
  }
}

// ─── Provider ────────────────────────────────────────────────────────────────

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, loadCache() || defaultData());
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // On mount: fetch latest from JSONBin and hydrate state
  useEffect(() => {
    setSyncing(true);
    fetchData()
      .then(data => {
        dispatch({ type: 'SET_ALL', payload: data });
        setSyncError(false);
      })
      .catch(() => setSyncError(true))
      .finally(() => { setSyncing(false); setLoaded(true); });
  }, []);

  // On every state change (after initial load): push to JSONBin
  useEffect(() => {
    if (!loaded) return;
    setSyncing(true);
    saveData(state)
      .then(() => setSyncError(false))
      .catch(() => setSyncError(true))
      .finally(() => setSyncing(false));
  }, [state, loaded]);

  return (
    <AppContext.Provider value={{ state, dispatch, syncing, syncError, loaded }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
