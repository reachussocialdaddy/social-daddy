import React from 'react';

interface ServiceDetailProps {
  service: {
    id: string;
    title: string;
    desc: string;
    content?: string;
  };
  onBack: () => void;
  onOpenConsultation?: () => void;
}

const ServiceDetail: React.FC<ServiceDetailProps> = ({ service, onBack, onOpenConsultation }) => {
  if (!service) return null;

  const displayContent = service.content;

  return (
    <div className="bg-white min-h-screen pt-40 pb-24">
      <style dangerouslySetInnerHTML={{ __html: `
        .service-rich-content {
          font-size: 16px !important;
          line-height: 1.8 !important;
          font-weight: 500 !important;
          color: #374151 !important;
          white-space: pre-wrap; /* Preserve line breaks from admin panel */
          word-break: break-word;
        }
        @media (min-width: 768px) {
          .service-rich-content { font-size: 18px !important; }
        }
        .service-rich-content h1, 
        .service-rich-content h2, 
        .service-rich-content h3 {
          color: #050709 !important;
          font-weight: 800 !important;
          line-height: 1.2 !important;
          margin-top: 2.5rem !important;
          margin-bottom: 1.25rem !important;
          display: block;
          white-space: normal;
        }
        .service-rich-content h2 { font-size: 1.75rem !important; }
        .service-rich-content h3 { font-size: 1.25rem !important; }
        
        .service-rich-content ul { 
          list-style-type: disc !important; 
          padding-left: 1.5rem !important;
          margin-top: 1.5rem !important; 
          margin-bottom: 1.5rem !important; 
          display: block;
          white-space: normal;
        }
        .service-rich-content ol { 
          list-style-type: decimal !important; 
          padding-left: 1.5rem !important; 
          margin-top: 1.5rem !important; 
          margin-bottom: 1.5rem !important; 
          display: block;
          white-space: normal;
        }
        .service-rich-content li { 
          margin-bottom: 1rem !important; 
          display: list-item !important; 
          white-space: normal !important;
          overflow: visible !important;
        }
        .service-rich-content p {
          margin-bottom: 1.5rem !important;
          display: block;
          white-space: normal;
        }
        .service-rich-content strong {
          color: #050709 !important;
          font-weight: 700 !important;
        }
        .service-rich-content img {
          display: block;
          max-width: 100%;
          height: auto;
          border-radius: 2rem;
          margin: 3rem 0;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.1);
          white-space: normal;
        }
      ` }} />

      <div className="container mx-auto px-6 max-w-4xl">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-[#00C2CB] font-bold text-[14px] uppercase tracking-widest mb-12 hover:gap-4 transition-all"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
          </svg>
          BACK TO SERVICES
        </button>

        <header className="mb-12 md:mb-16">
          <h1 className="text-[28px] sm:text-[34px] md:text-[56px] font-black capitalize tracking-tighter leading-[1.1] text-[#050709] mb-6 md:mb-8">
            {service.title || 'Service Details'}
          </h1>
          <div className="flex items-center gap-4">
            <div className="h-1 w-12 bg-[#00C2CB] rounded-full"></div>
            <p className="text-[#00C2CB] font-bold text-[14px] uppercase tracking-[0.3em]">SPECIALIZED SOLUTIONS</p>
          </div>
        </header>

        <div className="max-w-none">
          <div className="bg-[#F8FAFB] p-6 sm:p-8 md:p-12 rounded-[2rem] md:rounded-[3rem] mb-8 md:mb-12 border border-gray-100">
            <p className="text-[#050709] font-bold text-[16px] sm:text-[18px] md:text-[22px] normal-case tracking-tight leading-[1.5] whitespace-pre-wrap">
              {service.desc || 'Loading description...'}
            </p>
          </div>

          <div className="text-gray-800 normal-case service-rich-content">
            {displayContent && (
              <div dangerouslySetInnerHTML={{ __html: displayContent }} />
            )}
          </div>
        </div>

        <div className="mt-16 md:mt-20 p-8 sm:p-12 md:p-20 bg-[#050709] rounded-[2.5rem] md:rounded-[4rem] text-center shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#00C2CB] opacity-10 blur-[100px] group-hover:opacity-20 transition-opacity"></div>
          <h2 className="text-white text-[26px] sm:text-[32px] md:text-[42px] font-black capitalize tracking-tighter mb-8 relative z-10 leading-none">Ready To Grow<br/>Your Brand?</h2>
          <button 
            onClick={onOpenConsultation}
            className="bg-[#00C2CB] text-white font-black px-10 sm:px-14 py-5 sm:py-6 rounded-full uppercase tracking-widest text-[12px] sm:text-[14px] hover:bg-white hover:text-black transition-all shadow-xl active:scale-95 relative z-10"
          >
            BOOK A CONSULTATION
          </button>
        </div>
      </div>
    </div>
  );
};

export default ServiceDetail;