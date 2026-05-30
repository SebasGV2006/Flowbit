import { AnimatePresence, motion } from 'framer-motion';
import { useEffect } from 'react';
import { useAuthStore } from './hooks/useAuthStore';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';

function App() {
  const { isAuthenticated, initialize } = useAuthStore((state) => ({
    isAuthenticated: state.isAuthenticated,
    initialize: state.initialize,
  }));

  useEffect(() => {
    initialize();
  }, [initialize]);

  return (
    <div className="min-h-screen bg-page text-primary transition-colors duration-300">
      <AnimatePresence mode="wait">
        {isAuthenticated ? (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
          >
            <DashboardPage />
          </motion.div>
        ) : (
          <motion.div
            key="auth"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
          >
            <AuthPage />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
