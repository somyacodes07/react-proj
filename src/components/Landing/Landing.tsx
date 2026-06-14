import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Cpu, Activity, PlayCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const Landing: React.FC = () => {
  const navigate = useNavigate();
  const [mousePosition, setMousePosition] = useState({ x: -1000, y: -1000 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-secondary)', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
      
      {/* Interactive Mouse Glow */}
      <motion.div 
        animate={{ 
          x: mousePosition.x - 400, 
          y: mousePosition.y - 400 
        }}
        transition={{ type: "tween", ease: "easeOut", duration: 0.15 }}
        style={{
          position: 'fixed',
          top: 0, left: 0,
          width: '800px',
          height: '800px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(167, 139, 250, 0.15) 0%, transparent 60%)',
          pointerEvents: 'none',
          zIndex: 1
        }}
      />
      
      {/* Animated Background Grid Pattern */}
      <motion.div 
        animate={{ backgroundPosition: ['0px 0px', '40px 40px'] }}
        transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
        style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          zIndex: 0,
          opacity: 0.08,
          backgroundImage: 'radial-gradient(#000 2px, transparent 2px)',
          backgroundSize: '40px 40px',
          pointerEvents: 'none'
        }}
      />

      {/* Navbar */}
      <nav style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        padding: '16px 32px', 
        borderBottom: '3px solid var(--border-normal)',
        background: 'var(--bg-primary)',
        position: 'relative',
        zIndex: 10
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <img src="/logo.svg" alt="Logo" width="32" height="32" />
          <h1 style={{ margin: 0, fontSize: '20px', fontWeight: 900, textTransform: 'uppercase' }}>Visual Turing</h1>
        </div>
        <div style={{ fontWeight: 800, fontSize: '14px', textTransform: 'uppercase', background: 'var(--accent-amber)', padding: '4px 12px', border: '2px solid #000', boxShadow: '2px 2px 0px #000' }}>
          By SOMYAJEET
        </div>
      </nav>

      {/* Hero Section */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '64px 24px', textAlign: 'center', position: 'relative', zIndex: 10 }}>
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', bounce: 0.5 }}
          style={{ 
            background: 'var(--accent-cyan)', 
            padding: '8px 16px', 
            border: '3px solid #000', 
            boxShadow: '4px 4px 0px #000',
            fontWeight: 900,
            textTransform: 'uppercase',
            marginBottom: '32px'
          }}>
          Interactive Computability Sandbox
        </motion.div>
        
        <motion.h2 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          style={{ 
            fontSize: 'clamp(48px, 8vw, 80px)', 
            lineHeight: 1, 
            fontWeight: 900, 
            margin: '0 0 24px 0',
            textTransform: 'uppercase',
            textShadow: '4px 4px 0px rgba(0,0,0,0.1)'
          }}>
          Simulate.<br />
          <span style={{ color: 'var(--accent-amber)', WebkitTextStroke: '2px #000' }}>Visualize.</span><br />
          Understand.
        </motion.h2>

        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          style={{ 
            maxWidth: '600px', 
            fontSize: '20px', 
            fontWeight: 600, 
            color: 'var(--text-secondary)',
            margin: '0 0 48px 0',
            lineHeight: 1.5
          }}>
          A striking, neo-brutalist environment to build, test, and observe Turing Machines in real-time right inside your browser.
        </motion.p>

        <motion.button 
          whileHover={{ scale: 1.05, boxShadow: '4px 4px 0px #000', x: 2, y: 2 }}
          whileTap={{ scale: 0.95, boxShadow: '0px 0px 0px #000', x: 4, y: 4 }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 400, damping: 17, delay: 0.4 }}
          onClick={() => navigate('/visualize')}
          style={{
            background: 'var(--accent-green)',
            color: '#000',
            border: '4px solid #000',
            padding: '20px 40px',
            fontSize: '24px',
            fontWeight: 900,
            textTransform: 'uppercase',
            boxShadow: '8px 8px 0px #000',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '16px'
          }}
        >
          Launch Sandbox <ArrowRight size={28} strokeWidth={3} />
        </motion.button>

        {/* Features grid */}
        <div style={{ 
          display: 'flex', 
          gap: '24px', 
          marginTop: '80px', 
          flexWrap: 'wrap', 
          justifyContent: 'center',
          maxWidth: '1000px'
        }}>
          {[
            { title: "Infinite Tape", icon: <Cpu size={32} />, color: "var(--accent-amber)" },
            { title: "State Graph", icon: <Activity size={32} />, color: "var(--accent-cyan)" },
            { title: "Real-time Execution", icon: <PlayCircle size={32} />, color: "var(--accent-purple)" }
          ].map((feature, i) => (
            <motion.div 
              key={i} 
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + (i * 0.1), type: 'spring' }}
              whileHover={{ 
                y: -10, 
                scale: 1.05,
                rotate: i % 2 === 0 ? 2 : -2,
                boxShadow: '12px 12px 0px #000',
                transition: { type: 'spring', stiffness: 500, damping: 15 }
              }}
              style={{
                background: '#fff',
                border: '3px solid #000',
                boxShadow: '6px 6px 0px #000',
                padding: '24px',
                width: '280px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '16px',
                cursor: 'pointer'
              }}>
              <div style={{ background: feature.color, padding: '16px', borderRadius: '50%', border: '3px solid #000' }}>
                {feature.icon}
              </div>
              <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 900, textTransform: 'uppercase' }}>{feature.title}</h3>
            </motion.div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default Landing;
