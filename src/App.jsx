import React, { useEffect } from 'react';
import { FaApple } from 'react-icons/fa';
import Desktop from './pages/Desktop';
import { useOSStore } from './store/osStore';

function App() {
  const isBooting = useOSStore((s) => s.isBooting);
  const setBooting = useOSStore((s) => s.setBooting);

  useEffect(() => {
    if (!isBooting) return;
    const timer = setTimeout(() => {
      setBooting(false);
    }, 1600);
    return () => clearTimeout(timer);
  }, [isBooting, setBooting]);

  if (isBooting) {
    return (
      <div className="w-screen h-screen bg-black flex flex-col items-center justify-center text-white fixed inset-0 z-[9999] select-none">
        <FaApple className="text-[68px] text-white mb-12" />
        <div className="w-44 h-1 bg-white/20 rounded-full overflow-hidden">
          <div
            className="h-full bg-white rounded-full"
            style={{ animation: 'macBootProgress 1.5s cubic-bezier(0.22, 1, 0.36, 1) forwards' }}
          />
        </div>
        <style>{`
          @keyframes macBootProgress {
            0% { width: 0%; }
            45% { width: 58%; }
            80% { width: 88%; }
            100% { width: 100%; }
          }
        `}</style>
      </div>
    );
  }

  return <Desktop />;
}

export default App;
