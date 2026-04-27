import React from 'react';

interface WhatWeDoProps {
  content?: any;
  onNavigate?: (view: string) => void;
  onOpenConsultation?: () => void;
}

const WhatWeDo: React.FC<WhatWeDoProps> = ({ content, onNavigate, onOpenConsultation }) => {
  const title = String(content?.title || "");
  const description = String(content?.description || "");

  if (!title && !description) return null;

  const titleParts = title.split(' ');
  const firstWord = titleParts[0] || "What";
  const restOfTitle = titleParts.slice(1).join(' ');

  return (
    <section className="py-16 md:py-24 bg-white" id="about">
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="flex flex-col lg:flex-row items-start justify-between gap-8 lg:gap-12 mb-12 md:mb-32">
          <div className="w-full lg:w-1/3">
            <h2 className="text-[22px] sm:text-[28px] md:text-[32px] font-bold capitalize tracking-tighter leading-none">
              <span className="text-[#00C2CB]">{firstWord}</span> {restOfTitle}
            </h2>
          </div>
          <div className="w-full lg:w-2/3">
            <p className="text-gray-400 font-medium leading-[1.7] text-[15px] sm:text-[16px] md:text-[18px] normal-case tracking-tight mb-8 whitespace-pre-wrap">
              {description}
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button 
                onClick={() => onNavigate?.('about')}
                className="w-full sm:w-auto bg-[#00C2CB] text-white font-bold text-[13px] md:text-[14px] py-4 px-8 md:px-10 rounded-full uppercase tracking-widest shadow-md hover:bg-black transition-colors"
              >
                ABOUT SOCIAL DADDY
              </button>
              <button 
                onClick={onOpenConsultation}
                className="w-full sm:w-auto border-2 border-[#00C2CB] text-[#00C2CB] font-bold text-[13px] md:text-[14px] py-4 px-8 md:px-10 rounded-full uppercase tracking-widest hover:bg-[#00C2CB] hover:text-white transition-all"
              >
                FREE CONSULTATION
              </button>
            </div>
          </div>
        </div>

        <div className="relative bg-white border border-gray-100 rounded-[2rem] md:rounded-[3rem] shadow-2xl p-6 sm:p-8 md:p-20 overflow-hidden">
          <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-16">
            <div className="w-full lg:w-1/2">
              <h3 className="text-[22px] sm:text-[28px] md:text-[32px] font-bold capitalize leading-[1.1] tracking-tighter text-[#050709]">
                Leading The <span className="text-[#00C2CB]">Next Wave</span> Of Creative Branding
              </h3>
            </div>
            <div className="w-full lg:w-1/2 flex flex-col gap-4">
              <input placeholder="Full Name *" className="bg-[#F4F7F9] rounded-full px-6 py-4 text-[15px] md:text-[16px] font-semibold outline-none w-full" />
              <input placeholder="Email *" className="bg-[#F4F7F9] rounded-full px-6 py-4 text-[15px] md:text-[16px] font-semibold outline-none w-full" />
              <button className="bg-[#00C2CB] text-white font-bold py-4 rounded-full uppercase tracking-[0.2em] text-[13px] md:text-[14px] shadow-lg mt-2">SUBMIT</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WhatWeDo;