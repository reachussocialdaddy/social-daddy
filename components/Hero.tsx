import React, { useState, useEffect } from 'react';

interface HeroProps {
  content?: any;
}

const Hero: React.FC<HeroProps> = ({ content }) => {
  const videoUrl = content?.videoUrl;
  const mobileVideoUrl = content?.mobileVideoUrl || videoUrl;
  const posterUrl = content?.posterUrl;
  
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  if (!videoUrl) return null;

  return (
    <section className="relative h-screen bg-[#050709] flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 z-0">
        {isMobile ? (
          mobileVideoUrl ? (
            <video 
              key="mobile-video"
              autoPlay 
              muted 
              loop 
              playsInline 
              preload="auto"
              poster={posterUrl || undefined}
              src={mobileVideoUrl} 
              className="w-full h-full object-cover pointer-events-none opacity-100" 
            />
          ) : null
        ) : (
          videoUrl ? (
            <video 
              key="desktop-video"
              autoPlay 
              muted 
              loop 
              playsInline 
              preload="auto"
              poster={posterUrl || undefined}
              src={videoUrl} 
              className="w-full h-full object-cover pointer-events-none opacity-100" 
            />
          ) : null
        )}
        
        {/* Fallback Poster Image if video fails or is loading */}
        {posterUrl && (
          <div 
            className="absolute inset-0 z-[-1] bg-cover bg-center"
            style={{ backgroundImage: `url(${posterUrl})` }}
          />
        )}
      </div>
      <div className="relative z-10 w-full px-6 flex flex-col items-center">
        {/* Content can be added here */}
      </div>
    </section>
  );
};

export default Hero;