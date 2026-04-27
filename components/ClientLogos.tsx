import React from 'react';

interface ClientLogosProps {
  content?: any;
}

const ClientLogos: React.FC<ClientLogosProps> = ({ content }) => {
  // Robust array check
  const rawLogos = content?.logos;
  const logos = Array.isArray(rawLogos) && rawLogos.length > 0 ? rawLogos : [];
  
  if (logos.length === 0) return null;

  // Duplicate for seamless infinite scroll
  const marqueeLogos = [...logos, ...logos, ...logos, ...logos];

  return (
    <section className="py-12 bg-white border-y border-gray-50 overflow-hidden">
      <div className="relative group">
        <div className="flex w-fit animate-logo-marquee group-hover:pause items-center">
          {marqueeLogos.map((logo: any, idx: number) => (
            <div 
              key={idx} 
              className="flex-shrink-0 w-40 md:w-64 mx-8 md:mx-16 flex items-center justify-center grayscale opacity-40 hover:grayscale-0 hover:opacity-100 transition-all duration-500"
            >
              {logo?.url ? (
                <img 
                  src={logo.url} 
                  alt={`Client ${idx}`} 
                  className="max-w-full max-h-12 md:max-h-16 object-contain"
                />
              ) : (
                <span className="text-gray-300 font-bold">LOGO</span>
              )}
            </div>
          ))}
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes logo-marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-logo-marquee {
          animation: logo-marquee 40s linear infinite;
        }
        .pause {
          animation-play-state: paused;
        }
      `}} />
    </section>
  );
};

export default ClientLogos;