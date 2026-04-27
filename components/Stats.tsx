import React from 'react';

interface StatsProps {
  content?: any;
}

const Stats: React.FC<StatsProps> = ({ content }) => {
  const rawItems = content?.items;
  const items = Array.isArray(rawItems) ? rawItems : [];

  if (items.length === 0) return null;

  return (
    <section className="relative py-24 overflow-hidden bg-[#050709]">
      <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80" 
          className="w-full h-full object-cover grayscale opacity-[0.5] brightness-75" 
          alt="Cityscape" 
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#050709] via-transparent to-[#050709]"></div>
      </div>
      
      <div className="container mx-auto px-6 relative z-10 max-w-7xl">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {items.map((s: any, idx: number) => (
            <div key={idx} className="bg-white px-4 sm:px-8 py-8 sm:py-12 text-center rounded-[1.2rem] md:rounded-[1.5rem] shadow-2xl flex flex-col justify-center min-h-[140px] md:min-h-[160px] hover-lift">
              <h3 className="text-[28px] sm:text-[32px] md:text-[42px] font-bold text-[#050709] tracking-tighter mb-1">{s?.value || s?.v || '0'}</h3>
              <p className="text-[12px] sm:text-[16px] font-semibold text-gray-400 normal-case tracking-tight leading-relaxed">
                {s?.label || s?.l || ''}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Stats;