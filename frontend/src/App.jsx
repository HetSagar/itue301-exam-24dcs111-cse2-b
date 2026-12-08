import { lazy, Suspense } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import NavBar from './components/NavBar.jsx';
import LoadingSpinner from './components/LoadingSpinner.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import LoginPage from './pages/LoginPage.jsx';
import BookParcelPage from './pages/BookParcelPage.jsx';
import MyParcelsPage from './pages/MyParcelsPage.jsx';

const AgentPanel = lazy(() => import('./pages/AgentPanel.jsx'));

function PageFrame({ children }) {
  return <motion.div initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: .18 }}>{children}</motion.div>;
}

export default function App() {
  const location = useLocation();
  return <MotionConfig reducedMotion="user"><div className="min-h-screen"><NavBar /><AnimatePresence mode="wait"><Routes location={location} key={location.pathname}>
    <Route path="/" element={<PageFrame><LoginPage /></PageFrame>} />
    <Route element={<ProtectedRoute role="customer" />}>
      <Route path="/book" element={<PageFrame><BookParcelPage /></PageFrame>} />
      <Route path="/my-parcels" element={<PageFrame><MyParcelsPage /></PageFrame>} />
    </Route>
    <Route element={<ProtectedRoute role="agent" />}><Route path="/agent" element={<PageFrame><Suspense fallback={<div className="grid min-h-[60vh] place-items-center"><LoadingSpinner label="Loading agent tools…" /></div>}><AgentPanel /></Suspense></PageFrame>} /></Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></AnimatePresence></div></MotionConfig>;
}
