"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { Great_Vibes, Cinzel, Amiri, Montserrat } from "next/font/google";
import confetti from "canvas-confetti";
import { useConversation } from "@11labs/react"; // Updated import
import { Mic, MicOff, Volume2, VolumeX } from "lucide-react";

// --- FONTS ---
const greatVibes = Great_Vibes({ subsets: ["latin"], weight: "400" });
const cinzel = Cinzel({ subsets: ["latin"], weight: ["400", "700"] });
const amiri = Amiri({ subsets: ["arabic", "latin"], weight: ["400", "700"] });
const montserrat = Montserrat({ subsets: ["latin"], weight: ["300", "400", "600"] });

export default function Home() {
  // --- UI STATES ---
  const [inputName, setInputName] = useState("");
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [error, setError] = useState(false);
  const [displayedMessage, setDisplayedMessage] = useState("");
  const [shake, setShake] = useState(false);
  
  // --- VOICE AGENT STATES ---
  const [hasPermission, setHasPermission] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [voiceError, setVoiceError] = useState("");

  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // --- CONFIGURATION ---
  const REQUIRED_NAME = "Miss Hira";
  const fullMessage = " May Allah (SWT) accept your Umrah. May this blessed journey illuminate your heart with Noor, bring peace to your soul, and may every prayer you made be answered. Please remember us in your Duas. ✨";

  // --- ELEVENLABS HOOK ---
  const conversation = useConversation({
    onConnect: () => console.log("Connected to ElevenLabs"),
    onDisconnect: () => console.log("Disconnected from ElevenLabs"),
    onMessage: (message) => console.log("Received message:", message),
    onError: (error: string | Error) => {
      const msg = typeof error === "string" ? error : error.message;
      setVoiceError(msg);
      console.error("Error:", error);
    },
  });

  const { status, isSpeaking } = conversation;

  // --- MIC PERMISSION ---
  useEffect(() => {
    const requestMicPermission = async () => {
      try {
        await navigator.mediaDevices.getUserMedia({ audio: true });
        setHasPermission(true);
      } catch (error) {
        setVoiceError("Microphone access denied");
      }
    };
    requestMicPermission();
  }, []);

  // --- VOICE HANDLERS ---
  const handleStartConversation = async () => {
    try {
      const agentId = process.env.NEXT_PUBLIC_ELEVENLABS_AGENT_ID;
      if (!agentId) {
        setVoiceError("Agent ID missing in .env file");
        return;
      }
      await conversation.startSession({ agentId });
    } catch (error) {
      setVoiceError("Failed to start conversation");
    }
  };

  const handleEndConversation = async () => {
    try {
      await conversation.endSession();
    } catch (error) {
      setVoiceError("Failed to end conversation");
    }
  };

  const toggleMute = async () => {
    try {
      await conversation.setVolume({ volume: isMuted ? 1 : 0 });
      setIsMuted(!isMuted);
    } catch (error) {
      console.error("Volume Error", error);
    }
  };

  // --- GOLD DUST ANIMATION ---
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let particlesArray: any[] = [];
    
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    
    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();

    class Particle {
      x: number; y: number; size: number; speedX: number; speedY: number; color: string;
      constructor() {
        this.x = Math.random() * canvas!.width;
        this.y = Math.random() * canvas!.height;
        this.size = Math.random() * 2;
        this.speedX = Math.random() * 0.2 - 0.1;
        this.speedY = Math.random() * 0.2 - 0.1;
        this.color = "rgba(212, 175, 55, " + (Math.random() * 0.6 + 0.2) + ")";
      }
      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        if (this.size > 0.2) this.size -= 0.01;
        if (this.size <= 0.2) this.size = Math.random() * 2;
        if (this.x < 0 || this.x! > canvas!.width) this.speedX *= -1;
        if (this.y < 0 || this.y! > canvas!.height) this.speedY *= -1;
      }
      draw() {
        if(!ctx) return;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.shadowBlur = 5;
        ctx.shadowColor = this.color;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }

    const initDust = () => {
      particlesArray = [];
      let numberOfParticles = (canvas.width * canvas.height) / 15000;
      for (let i = 0; i < numberOfParticles; i++) particlesArray.push(new Particle());
    };

    const animateDust = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
        particlesArray[i].draw();
      }
      requestAnimationFrame(animateDust);
    };

    initDust();
    animateDust();

    return () => window.removeEventListener("resize", resizeCanvas);
  }, []);

  // --- UNLOCK LOGIC ---
  const handleUnlock = useCallback(() => {
    if (inputName.trim().toLowerCase() === REQUIRED_NAME.toLowerCase()) {
      setError(false);
      setIsUnlocked(true);
      triggerConfetti();
      startFlowerRain();
      
      let i = 0;
      setDisplayedMessage("");
      const typeInterval = setInterval(() => {
        if (i < fullMessage.length) {
          setDisplayedMessage((prev) => prev + fullMessage.charAt(i));
          i++;
        } else {
          clearInterval(typeInterval);
        }
      }, 40);
      
    } else {
      setError(true);
      setShake(true);
      setTimeout(() => setShake(false), 500);
    }
  }, [inputName]);

  const triggerConfetti = () => {
    const duration = 3000;
    const end = Date.now() + duration;
    const frame = () => {
        confetti({ particleCount: 5, angle: 60, spread: 55, origin: { x: 0 }, colors: ["#d4af37", "#fff"] });
        confetti({ particleCount: 5, angle: 120, spread: 55, origin: { x: 1 }, colors: ["#d4af37", "#fff"] });
        if (Date.now() < end) requestAnimationFrame(frame);
    };
    frame();
  };

  const startFlowerRain = () => {
    const emojis = ["🌸", "🌹", "🌺", "🌷", "✨"];
    const interval = setInterval(() => {
        const flower = document.createElement("div");
        flower.classList.add("flower");
        flower.innerText = emojis[Math.floor(Math.random() * emojis.length)];
        flower.style.left = Math.random() * 95 + "vw";
        flower.style.fontSize = Math.random() * 20 + 15 + "px";
        flower.style.animationDuration = Math.random() * 3 + 3 + "s";
        document.body.appendChild(flower);
        setTimeout(() => flower.remove(), 6000);
    }, 300);
    setTimeout(() => clearInterval(interval), 15000);
  };

  return (
    <main className={`flex min-h-screen flex-col items-center justify-center relative overflow-hidden p-5 ${montserrat.className}`}>
      
      {/* Background Layers */}
      <div className="bg-overlay"></div>
      <canvas ref={canvasRef} className="fixed top-0 left-0 w-full h-full z-0 pointer-events-none" />
      <div className="mandala"></div>

      <div className="container relative z-10 w-full max-w-[500px] perspective-[1500px]">
        <div 
          className={`card-panel p-8 md:p-10 text-center min-h-[400px] flex flex-col justify-center items-center transition-all duration-700
            ${shake ? "animate-[shake_0.4s_ease-in-out]" : ""}
          `}
          style={{ transform: isUnlocked ? "rotateY(0deg)" : "rotateY(0deg)" }}
        >
          
          {/* 1. LOGIN VIEW */}
          {!isUnlocked && (
            <div className="w-full animate-in fade-in zoom-in duration-500">
              <div style={{ fontSize: "3.5rem", marginBottom: "15px", filter: "drop-shadow(0 0 15px var(--gold))" }} className="animate-pulse">✨</div>
              <h1 className={`text-4xl md:text-5xl mb-3 font-bold tracking-widest gold-text ${cinzel.className}`}>WELCOME</h1>
              <p className="text-sm text-gray-400 mb-8">Enter the guest name to unlock the page</p>
              
              <div className="mb-6 w-full flex justify-center">
                <input 
                  type="text" 
                  value={inputName}
                  onChange={(e) => setInputName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleUnlock()}
                  placeholder="Type Name Here..." 
                  className="custom-input rounded-full text-white text-center py-4 px-5 w-full outline-none font-sans text-base"
                  autoComplete="off"
                />
              </div>

              <button 
                onClick={handleUnlock}
                className={`gold-btn w-full py-4 rounded-full font-bold tracking-widest cursor-pointer border-none ${cinzel.className}`}
              >
                UNLOCK
              </button>
              
              <p className={`text-red-400 mt-4 text-xs font-bold tracking-widest transition-opacity duration-300 ${error ? "opacity-100" : "opacity-0"}`}>
                INCORRECT NAME
              </p>
            </div>
          )}

          {/* 2. CELEBRATION VIEW */}
          {isUnlocked && (
            <div className="w-full animate-in zoom-in fade-in duration-1000">
              <div className={`text-2xl md:text-4xl text-[#f9f295] mb-4 drop-shadow-[0_0_10px_rgba(212,175,55,0.5)] ${amiri.className}`}>
                بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
              </div>
              
              <div className="text-6xl md:text-8xl my-4 drop-shadow-[0_0_30px_rgba(212,175,55,0.4)] animate-[heartbeat_3s_infinite_ease-in-out]">
                🕋
              </div>
              
              <h2 className={`text-3xl md:text-5xl mb-2 gold-text ${cinzel.className}`}>Umrah Mubarak</h2>
              <div className={`text-4xl md:text-6xl text-white drop-shadow-[0_0_20px_var(--gold)] mb-6 break-words ${greatVibes.className}`}>
                Miss Hira
              </div>

              <div className={`text-base md:text-lg text-gray-200 leading-relaxed min-h-[80px] ${amiri.className}`}>
                {displayedMessage}
                <span style={{ color: "var(--gold)" }} className="animate-[blink_1s_infinite]">|</span>
              </div>

              {/* --- CUSTOM THEMED VOICE WIDGET --- */}
              <div className="mt-8 pt-6 border-t border-[rgba(212,175,55,0.2)] w-full">
                
                {/* Mute Button (Small) */}
                {status === "connected" && (
                  <div className="absolute top-4 right-4">
                     <button onClick={toggleMute} className="text-[#d4af37] hover:text-white transition-colors">
                       {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
                     </button>
                  </div>
                )}

                {/* Main Action Button */}
                <div className="flex flex-col items-center gap-3">
                  {status === "connected" ? (
                    <button
                      onClick={handleEndConversation}
                      className="relative group flex items-center gap-2 px-6 py-3 bg-red-900/60 border border-red-500 rounded-full text-red-200 hover:bg-red-800/80 transition-all"
                    >
                      <MicOff size={18} />
                      <span className={cinzel.className}>End Chat</span>
                      {/* Pulse Ring */}
                      <span className="absolute inset-0 rounded-full ring-4 ring-red-500/20 animate-pulse"></span>
                    </button>
                  ) : (
                    <button
                      onClick={handleStartConversation}
                      disabled={!hasPermission}
                      className={`gold-btn flex items-center gap-2 px-8 py-3 rounded-full font-bold tracking-widest text-[#051F20] ${cinzel.className} ${!hasPermission ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <Mic size={20} />
                      <span>TALK TO US</span>
                    </button>
                  )}

                  {/* Status Text */}
                  <p className="text-xs text-gray-400 mt-1 font-sans tracking-wide h-5">
                    {voiceError ? (
                      <span className="text-red-400">{voiceError}</span>
                    ) : status === "connected" ? (
                      isSpeaking ? (
                        <span className="text-[#d4af37] animate-pulse">Agent is speaking...</span>
                      ) : (
                        "Listening..."
                      )
                    ) : (
                      !hasPermission ? "Microphone access needed" : "Start voice chat"
                    )}
                  </p>
                </div>
              </div>
              
            </div>
          )}

        </div>
      </div>

      {/* CSS STYLES */}
      <style jsx global>{`
        @keyframes shake {
          0% { transform: translateX(0); }
          25% { transform: translateX(-10px); }
          50% { transform: translateX(10px); }
          75% { transform: translateX(-10px); }
          100% { transform: translateX(0); }
        }
        .custom-input {
          background: rgba(0,0,0,0.3);
          border: 1px solid rgba(212, 175, 55, 0.3);
          transition: 0.3s;
        }
        .custom-input:focus {
          border-color: #d4af37;
          box-shadow: 0 0 15px rgba(212, 175, 55, 0.3);
        }
        .gold-btn {
          background: linear-gradient(135deg, #967322, #d4af37, #967322);
          background-size: 200%;
          transition: 0.4s;
          box-shadow: 0 10px 25px rgba(212, 175, 55, 0.3);
        }
        .gold-btn:hover {
          background-position: right;
          transform: translateY(-2px);
          box-shadow: 0 15px 35px rgba(212, 175, 55, 0.5);
        }
        .gold-text {
          background: linear-gradient(to right, #8a6e28, #f9f295, #8a6e28);
          background-size: 200%;
          -webkit-background-clip: text;
          color: transparent;
          animation: shine 3s linear infinite;
        }
        @keyframes shine { to { background-position: 200% center; } }
      `}</style>
    </main>
  );
}