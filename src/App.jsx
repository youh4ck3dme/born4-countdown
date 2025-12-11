import React, { useState, useEffect } from 'react';

// Vložíme Google Fonts dynamicky
const FontLink = () => (
  <link
    href="https://fonts.googleapis.com/css2?family=Oswald:wght@500;700&family=Share+Tech+Mono&display=swap"
    rel="stylesheet"
  />
);

export default function App() {
  const [timeLeft, setTimeLeft] = useState({ days: '00', hours: '00', minutes: '00', seconds: '00' });
  const [signalState, setSignalState] = useState('NO_SIGNAL'); // NO_SIGNAL, TUNING, LOCKED
  const [glitchIntensity, setGlitchIntensity] = useState(0);

  // --- 1. Signal Simulation Logic ---
  useEffect(() => {
    // Sequence: No Signal (Static/Test Pattern) -> Tuning -> Locked (Countdown)
    const bootSequence = async () => {
      // Start with heavy static/noise (No Signal)
      setGlitchIntensity(1); // 100% glitch/noise
      
      // After 2.5s, switch to 'TUNING' (trying to lock signal)
      setTimeout(() => {
        setSignalState('TUNING');
        setGlitchIntensity(0.6);
      }, 2500);

      // After 4.5s, Lock signal (Countdown appears)
      setTimeout(() => {
        setSignalState('LOCKED');
        setGlitchIntensity(0.1); // Residual analog noise
      }, 4500);

      // Slowly clean up the signal
      setTimeout(() => {
        setGlitchIntensity(0.02); // Stable
      }, 6000);
    };

    bootSequence();

    // Random Signal Drops loop
    const glitchInterval = setInterval(() => {
        if (Math.random() > 0.95) {
            // Short signal drop
            const intensity = Math.random() * 0.5;
            setGlitchIntensity(intensity);
            setTimeout(() => setGlitchIntensity(0.02), 200 + Math.random() * 800);
        }
    }, 2000);

    return () => clearInterval(glitchInterval);
  }, []);


  // --- 2. Countdown Logic ---
  useEffect(() => {
    const getNextSunday = () => {
      const now = new Date();
      const result = new Date(now);
      const dayOfWeek = now.getDay(); // 0 = Nedeľa
      let distance = (7 - dayOfWeek) % 7;
      result.setDate(now.getDate() + distance);
      result.setHours(16, 0, 0, 0);
      
      // Ak je už po 16:00 v nedeľu, posunúť na ďalší týždeň
      if (result < now) {
        result.setDate(result.getDate() + 7);
      }
      return result;
    };

    const targetDate = getNextSunday();

    const updateCountdown = () => {
      const now = new Date().getTime();
      const distance = targetDate.getTime() - now;

      if (distance < 0) {
        setTimeLeft({ days: '00', hours: '00', minutes: '00', seconds: '00' });
        return;
      }

      const d = Math.floor(distance / (1000 * 60 * 60 * 24));
      const h = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const m = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const s = Math.floor((distance % (1000 * 60)) / 1000);

      setTimeLeft({
        days: d < 10 ? `0${d}` : d,
        hours: h < 10 ? `0${h}` : h,
        minutes: m < 10 ? `0${m}` : m,
        seconds: s < 10 ? `0${s}` : s,
      });
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative w-screen h-screen bg-[#050505] overflow-hidden flex justify-center items-center font-oswald text-[#e0e0e0]">
      <FontLink />
      <GlobalEffects />
      
      {/* --- CSS & Animations --- */}
      <style>{`
        :root { --phosphor-white: #e0e0e0; --phosphor-red: #d80027; }

        /* Screen Container */
        .crt-screen {
            background: #e3dbcc;
            box-shadow: 0 0 100px rgba(255, 255, 255, 0.1), inset 0 0 80px rgba(0, 0, 0, 0.6);
            /* Boot Animation handled by JS state classes now */
            transform: scale(1); opacity: 1; /* Default on state */
        }
        
        /* Initial off state only applied if explicitly wanted, otherwise JS handles startup visuals */
        .screen-turning-on { animation: turnOn 4s ease-out forwards; }

        @keyframes turnOn {
            0% { transform: scale(1, 0.01) translate(0, 0); opacity: 0; filter: brightness(30); }
            30% { transform: scale(1, 0.01) translate(0, 0); opacity: 1; filter: brightness(5); }
            45% { transform: scale(1, 0.05) translate(0, 0); opacity: 1; }
            70% { transform: scale(1, 1) translate(0, 0); opacity: 1; filter: brightness(1.5); }
            100% { transform: scale(1, 1) translate(0, 0); opacity: 1; filter: brightness(1); }
        }

        /* --- Signal Glitches --- */
        .glitch-active {
            animation: glitch-anim 0.2s infinite;
        }
        
        @keyframes glitch-anim {
            0% { transform: translate(0); }
            20% { transform: translate(-2px, 2px); }
            40% { transform: translate(-2px, -2px); }
            60% { transform: translate(2px, 2px); }
            80% { transform: translate(2px, -2px); }
            100% { transform: translate(0); }
        }

        .rgb-split {
            text-shadow: 2px 0 blue, -2px 0 red;
        }

        /* --- Background Patterns --- */
        .grid-bg {
            background-image: 
                linear-gradient(rgba(0,0,0,0.1) 1px, transparent 1px),
                linear-gradient(90deg, rgba(0,0,0,0.1) 1px, transparent 1px);
            background-size: 5vmin 5vmin;
        }
        
        .scanlines {
            background: linear-gradient(to bottom, rgba(255,255,255,0), rgba(255,255,255,0) 50%, rgba(0,0,0,0.2) 50%, rgba(0,0,0,0.2));
            background-size: 100% 4px;
        }

        .glass-overlay {
            background: radial-gradient(circle at 30% 30%, rgba(255,255,255,0.1), transparent 30%),
                        radial-gradient(circle at 70% 70%, transparent 60%, rgba(0,0,0,0.4) 100%);
            box-shadow: inset 0 0 20vmin rgba(0,0,0,0.8);
        }

        /* --- Fonts / Utils --- */
        .font-oswald { font-family: 'Oswald', sans-serif; }
        .font-mono-tech { font-family: 'Share Tech Mono', monospace; }
        
        .digit-red {
            color: #d80027;
            text-shadow: 0 0 5px rgba(216, 0, 39, 0.4);
            animation: pulse 1s infinite;
        }

        @keyframes pulse {
            0%, 100% { text-shadow: 0 0 5px rgba(216, 0, 39, 0.4); }
            50% { text-shadow: 0 0 15px rgba(216, 0, 39, 0.8), 0 0 30px rgba(216,0,39,0.4); }
        }
        
        @keyframes snow {
            0% { background-position: 0 0; }
            100% { background-position: 100% 100%; }
        }
        
        .static-noise {
            position: absolute;
            top: -50%; left: -50%; right: -50%; bottom: -50%;
            width: 200%; height: 200%;
            background: transparent url('http://assets.iceable.com/img/noise-transparent.png') repeat 0 0;
            background-repeat: repeat;
            animation: snow .2s linear infinite;
            opacity: 0.15;
            pointer-events: none;
        }
      `}</style>

      {/* --- TV Set --- */}
      <div className="relative w-screen h-screen bg-black flex justify-center items-center overflow-hidden">
        
        {/* CRT Screen with Dynamic Classes */}
        <div className={`
            crt-screen relative w-[95vmin] h-[95vmin] rounded-[50%] overflow-hidden flex flex-col items-center justify-between
            ${signalState === 'NO_SIGNAL' ? 'screen-turning-on' : ''}
            ${glitchIntensity > 0.3 ? 'glitch-active' : ''}
        `}>
            
            {/* --- LAYERS --- */}
            
            {/* 1. Underlying Static/Test Pattern (Visible when signal is weak/lost) */}
            {(signalState === 'NO_SIGNAL' || glitchIntensity > 0.4) && (
                <div className="absolute inset-0 z-[1] bg-[#111] flex flex-col items-center justify-center">
                    <TestPattern />
                </div>
            )}

            {/* 2. Main Content (Locked Signal) */}
            <div className={`absolute inset-0 z-[2] flex flex-col items-center justify-between transition-opacity duration-300 ${glitchIntensity > 0.5 ? 'opacity-20' : 'opacity-100'}`}>
                
                {/* Background Grid */}
                <div className="absolute inset-0 grid-bg z-[-1]"></div>
                
                {/* Header */}
                <div className="mt-[15%] relative">
                    <div className="bg-black px-[6vmin] py-[1vmin] rounded-[2vmin] border-[0.5vmin] border-[#111] shadow-[0_0_15px_rgba(0,0,0,0.5)]">
                        <span className="text-[14vmin] font-bold leading-none tracking-[-0.5vmin] text-[#f0f0f0] uppercase">
                            BORN<span className="text-[#d80027] drop-shadow-[0_0_20px_rgba(216,0,39,0.6)]">4</span>
                        </span>
                    </div>
                </div>

                {/* Center Visuals */}
                <div className="grow flex flex-col justify-center items-center gap-[2vmin] w-full">
                    {/* Crosshairs */}
                    <div className="absolute top-1/2 left-1/2 w-full h-[2px] bg-black/20 -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
                    <div className="absolute top-1/2 left-1/2 h-full w-[2px] bg-black/20 -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
                </div>

                {/* Countdown */}
                <div className={`mb-[12%] flex gap-[3vmin] px-[4vmin] py-[2vmin] bg-black/5 rounded-[50px] backdrop-blur-[2px] ${glitchIntensity > 0.1 ? 'rgb-split' : ''}`}>
                    <TimeUnit value={timeLeft.days} label="DNI" />
                    <Separator />
                    <TimeUnit value={timeLeft.hours} label="HOD" />
                    <Separator />
                    <TimeUnit value={timeLeft.minutes} label="MIN" />
                    <Separator />
                    <TimeUnit value={timeLeft.seconds} label="SEK" isRed={true} />
                </div>

            </div>

            {/* 3. Overlays (Glass, Scanlines, Noise) */}
            <div className="absolute inset-0 glass-overlay z-[20] pointer-events-none rounded-[50%]"></div>
            <div className="absolute inset-0 scanlines z-[19] pointer-events-none opacity-50"></div>
            
            {/* Dynamic Noise Overlay based on signal strength */}
            <div className="absolute inset-0 z-[18] pointer-events-none overflow-hidden opacity-50 mix-blend-overlay">
                 <div className="static-noise" style={{ opacity: glitchIntensity > 0.2 ? glitchIntensity : 0.05 }}></div>
            </div>

            {/* Tuning Text Overlay */}
            {signalState === 'TUNING' && (
                 <div className="absolute top-[20%] w-full text-center z-[15] text-green-500 font-mono-tech text-[4vmin] animate-pulse">
                     SEARCHING SIGNAL...
                 </div>
            )}

        </div>
      </div>
    </div>
  );
}

// --- SUBCOMPONENTS ---

function TestPattern() {
    return (
        <div className="w-full h-full bg-[#1a1a1a] flex flex-col relative overflow-hidden">
             {/* Gradient Background */}
             <div className="absolute inset-0 bg-gradient-to-br from-gray-800 to-black opacity-50"></div>
             
             {/* SMPTE Bars */}
             <div className="h-[60%] flex w-full">
                <div className="flex-1 bg-gray-200"></div>
                <div className="flex-1 bg-yellow-400"></div>
                <div className="flex-1 bg-cyan-400"></div>
                <div className="flex-1 bg-green-500"></div>
                <div className="flex-1 bg-magenta-500"></div>
                <div className="flex-1 bg-red-600"></div>
                <div className="flex-1 bg-blue-600"></div>
             </div>
             
             {/* Lower Bars */}
             <div className="h-[20%] flex w-full">
                <div className="flex-1 bg-blue-600"></div>
                <div className="flex-1 bg-[#1a1a1a]"></div>
                <div className="flex-1 bg-magenta-500"></div>
                <div className="flex-1 bg-[#1a1a1a]"></div>
                <div className="flex-1 bg-cyan-400"></div>
                <div className="flex-1 bg-[#1a1a1a]"></div>
                <div className="flex-1 bg-gray-200"></div>
             </div>

             {/* Bottom Blacks */}
             <div className="h-[20%] w-full bg-[#050505] flex items-center justify-center">
                 <div className="w-[15vmin] h-[15vmin] rounded-full border-[1vmin] border-white/20"></div>
             </div>

             {/* Centered BORN4 Logo for NO SIGNAL */}
             <div className="absolute inset-0 flex items-center justify-center">
                 <div className="bg-black/80 px-8 py-4 rounded-xl border border-white/10 backdrop-blur-md">
                     <span className="text-white font-bold text-4xl tracking-widest">BORN<span className="text-red-600">4</span></span>
                     <div className="text-red-500 text-xs text-center mt-1 font-mono animate-pulse">NO SIGNAL</div>
                 </div>
             </div>
        </div>
    );
}

const GlobalEffects = () => (
    <div className="fixed inset-0 pointer-events-none z-50 mix-blend-hard-light opacity-5">
        <svg className="w-full h-full">
            <filter id="noise">
                <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch" />
                <feColorMatrix type="saturate" values="0" />
            </filter>
            <rect width="100%" height="100%" filter="url(#noise)" />
        </svg>
    </div>
);

function TimeUnit({ value, label, isRed = false }) {
  return (
    <div className="flex flex-col items-center">
      <span className={`font-mono-tech text-[8vmin] font-bold leading-none relative ${isRed ? 'digit-red' : 'text-[#111]'}`}>
        {value}
      </span>
      <span className="text-[1.8vmin] tracking-[0.3vmin] text-[#444] font-bold mt-[0.5vmin]">
        {label}
      </span>
    </div>
  );
}

function Separator() {
  return (
    <span className="text-[6vmin] text-[#888] mt-[1vmin] animate-[blink_1s_infinite_steps(1)]">
      :
    </span>
  );
}
