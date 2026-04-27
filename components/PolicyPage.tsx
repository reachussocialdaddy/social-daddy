import React from 'react';

interface PolicyPageProps {
  content?: {
    title?: string;
    content?: string;
  };
  onBack: () => void;
}

const PolicyPage: React.FC<PolicyPageProps> = ({ content, onBack }) => {
  const title = content?.title || "";
  const body = content?.content || "";

  if (!title && !body) return null;

  return (
    <div className="bg-white min-h-screen pt-40 pb-24">
      <style dangerouslySetInnerHTML={{ __html: `
        .policy-content {
          white-space: pre-wrap;
          word-break: break-word;
        }
        .policy-content h1, .policy-content h2, .policy-content h3 {
          color: #050709;
          font-weight: 800;
          margin-top: 2.5rem;
          margin-bottom: 1.25rem;
          display: block;
          white-space: normal;
        }
        .policy-content h1 { font-size: 2.5rem; }
        .policy-content h2 { font-size: 1.8rem; }
        .policy-content p { 
          margin-bottom: 1.5rem; 
          line-height: 1.8; 
          color: #4B5563;
          display: block;
          white-space: normal;
        }
        .policy-content ul { 
          list-style-type: disc !important; 
          padding-left: 1.5rem !important; 
          margin-bottom: 1.5rem !important;
          display: block;
          white-space: normal;
        }
        .policy-content ol { 
          list-style-type: decimal !important; 
          padding-left: 1.5rem !important; 
          margin-bottom: 1.5rem !important;
          display: block;
          white-space: normal;
        }
        .policy-content li { 
          margin-bottom: 0.75rem !important;
          display: list-item !important;
          white-space: normal;
        }
      `}} />
      <div className="container mx-auto px-6 max-w-4xl">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-[#00C2CB] font-bold text-[14px] uppercase tracking-widest mb-12 hover:gap-4 transition-all"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
          </svg>
          BACK TO HOME
        </button>

        <h1 className="text-[28px] sm:text-[34px] md:text-[56px] font-black capitalize tracking-tighter leading-none text-[#050709] mb-8 md:mb-12">
          {title}
        </h1>

        <div className="policy-content" dangerouslySetInnerHTML={{ __html: body }} />
      </div>
    </div>
  );
};

export default PolicyPage;