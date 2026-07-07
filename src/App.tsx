import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Features from './components/Features';
import Process from './components/Process';
import UseCases from './components/UseCases';
import Testimonials from './components/Testimonials';
import Pricing from './components/Pricing';
import FAQ from './components/FAQ';
import Footer from './components/Footer';
import AuthModal from './components/AuthModal';
import BookingModal from './components/BookingModal';
import { motion } from 'framer-motion';
import DashboardLayout from './components/dashboard/DashboardLayout';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  // Initialize session
  useEffect(() => {
    const savedSession = localStorage.getItem('cap_corp_ai_treasury_session');
    if (savedSession) {
      try {
        const parsed = JSON.parse(savedSession);
        setUser(parsed.user ?? null);
      } catch (e) {
        console.error('Failed to parse saved session:', e);
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('cap_corp_ai_treasury_session');
    setUser(null);
  };

  const handleAuthSuccess = (session: any) => {
    localStorage.setItem('cap_corp_ai_treasury_session', JSON.stringify(session));
    setUser(session.user);
  };

  const handleLaunchDemo = () => {
    const demoSession = {
      user: {
        email: 'demo@capai.com',
        user_metadata: { full_name: 'Demo Treasury Account' }
      }
    };
    localStorage.setItem('cap_corp_ai_treasury_session', JSON.stringify(demoSession));
    setUser(demoSession.user);
  };

  // Switch to full dashboard view if logged in
  if (user) {
    return (
      <DashboardLayout
        user={user}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 overflow-hidden relative">
      {/* Animated gradient mesh blobs in background */}
      <motion.div
        className="fixed top-0 left-1/4 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-3xl pointer-events-none -z-10"
        animate={{
          y: [0, 60, 0],
          opacity: [0.2, 0.4, 0.2],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
      <motion.div
        className="fixed top-1/3 right-1/4 w-[400px] h-[400px] bg-violet-600/10 rounded-full blur-3xl pointer-events-none -z-10"
        animate={{
          y: [0, -60, 0],
          opacity: [0.2, 0.4, 0.2],
        }}
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
      <motion.div
        className="fixed bottom-0 right-0 w-[500px] h-[500px] bg-emerald-600/10 rounded-full blur-3xl pointer-events-none -z-10"
        animate={{
          y: [0, 60, 0],
          x: [0, -60, 0],
          opacity: [0.15, 0.3, 0.15],
        }}
        transition={{
          duration: 14,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      {/* Grid Pattern Overlay */}
      <div
        className="fixed inset-0 -z-10 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(79, 70, 229, 0.3) 1px, transparent 1px), linear-gradient(to bottom, rgba(79, 70, 229, 0.3) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      {/* Layout Components */}
      <Navbar
        user={user}
        onLogout={handleLogout}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenBooking={() => setIsBookingOpen(true)}
      />

      <Hero
        user={user}
        onOpenAuth={handleLaunchDemo} // Launches demo instantly from Start trial
        onOpenBooking={() => setIsBookingOpen(true)}
      />

      <Features />
      <Process />
      <UseCases />
      <Testimonials />
      <Pricing />
      <FAQ />
      <Footer />

      {/* Modals Overlay */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />

      <BookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
      />
    </div>
  );
}

