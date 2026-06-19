import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AppProvider } from './context/AppContext';
import Home from './pages/Home';
import TripDetail from './pages/TripDetail';
import SetupBanner from './components/SetupBanner';

const pageVariants = {
  initial: { opacity: 0, x: 40 },
  animate: { opacity: 1, x: 0, transition: { type: 'spring', stiffness: 280, damping: 28 } },
  exit: { opacity: 0, x: -40, transition: { duration: 0.18 } },
};

function AppInner() {
  const [activeTripId, setActiveTripId] = useState(null);

  return (
    <>
      {/* <SetupBanner /> */}
      <AnimatePresence mode="wait">
        {activeTripId ? (
          <motion.div key={activeTripId} variants={pageVariants}
            initial="initial" animate="animate" exit="exit" className="min-h-screen">
            <TripDetail tripId={activeTripId} onBack={() => setActiveTripId(null)} />
          </motion.div>
        ) : (
          <motion.div key="home" variants={pageVariants}
            initial="initial" animate="animate" exit="exit" className="min-h-screen">
            <Home onSelectTrip={setActiveTripId} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppInner />
    </AppProvider>
  );
}
