import React from 'react';

interface CaseStudiesProps {
  content?: any;
}

const CaseStudies: React.FC<CaseStudiesProps> = ({ content }) => {
  const cases = content?.items || [];
  if (cases.length === 0) return null;
  const marqueeItems = Array.isArray(cases) ? [...cases, ...cases, ...cases, ...cases] : [];

  return (
    <section className="py-16 md:py-24 bg-white overflow-hidden">
      <div className="container mx-auto px-6 max-w-7xl">
        <h2 className="text-center text-[24px] sm:text-[28px] md:text-[32px] font-bold capitalize tracking-tighter mb-12 md:mb-20 text-[#050709]">
          <span className="text-[#00C2CB]">Case Studies</span> That Inspire
        </h2>
      </div>

      <div className="relative group">
        <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none"></div>
        <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none"></div>

        <div className="flex w-fit animate-marquee group-hover:pause">
          {marqueeItems.map((c: any, idx: number) => (
            <div 
              key={`${c.id}-${idx}`} 
              className="flex-shrink-0 w-[260px] sm:w-[300px] md:w-[400px] mx-4 sm:mx-6 flex flex-col rounded-[2.5rem] md:rounded-[3rem] overflow-hidden shadow-2xl border border-gray-100 bg-white group/card transition-transform hover:-translate-y-2"
            >
              <div className="p-10 text-center flex flex-col items-center">
                <span className="bg-black text-white text-[14px] font-bold px-6 py-2 rounded-full uppercase tracking-widest mb-6">
                  {c.tag}
                </span>
                <h3 className="text-[28px] md:text-[32px] capitalize font-bold tracking-tighter mb-2 leading-none">
                  {c.title}
                </h3>
                <p className="text-[16px] font-medium text-gray-400 normal-case tracking-tight leading-[1.6] px-4">
                  {c.desc}
                </p>
                <button className="mt-8 border-2 border-[#00C2CB] text-[#00C2CB] text-[14px] font-bold py-3 px-10 rounded-full uppercase tracking-widest group-hover/card:bg-[#00C2CB] group-hover/card:text-white transition-all">
                  EXPLORE MORE
                </button>
              </div>
              <div className="px-6 pb-6 mt-4">
                <div className="w-full aspect-[4/5] bg-gray-50 rounded-[2rem] overflow-hidden shadow-inner border border-gray-100 p-4">
                   <div className="w-full h-full rounded-xl overflow-hidden shadow-md">
                     {c.img ? (
                       <img src={c.img} alt={c.tag} className="w-full h-full object-cover grayscale group-hover/card:grayscale-0 transition-all duration-500" />
                     ) : (
                       <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                         <span className="text-gray-300">Image Missing</span>
                       </div>
                     )}
                   </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marquee 40s linear infinite;
        }
        .pause {
          animation-play-state: paused;
        }
      `}} />
    </section>
  );
};

export default CaseStudies;