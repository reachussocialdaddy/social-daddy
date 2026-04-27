import React from 'react';

interface PortfolioProps {
  content?: any;
  onNavigate?: (view: string) => void;
}

const PortfolioTeaser: React.FC<PortfolioProps> = ({ content, onNavigate }) => {
  const mainImg = content?.mainImg;
  const title1 = content?.title1;
  const title2 = content?.title2;

  if (!mainImg && !title1) return null;

  return (
    <section className="py-16 md:py-24 bg-white relative overflow-hidden flex flex-col items-center justify-center min-h-[60vh] md:min-h-[80vh]">
      <div className="container mx-auto px-6 relative flex flex-col items-center">
        
        {/* Background Elements */}
        <div className="relative w-full max-w-4xl h-[250px] sm:h-[300px] md:h-[400px] flex items-center justify-center">
          <div className="absolute left-[2%] sm:left-[5%] md:left-[10%] top-[10%] w-[120px] h-[120px] sm:w-[150px] sm:h-[150px] md:w-[280px] md:h-[280px] bg-[#00C2CB] rounded-full z-0 opacity-80 md:opacity-100"></div>
          <div className="absolute right-[2%] sm:right-[5%] md:right-[10%] top-[20%] md:top-[25%] w-[100px] h-[100px] sm:w-[130px] sm:h-[130px] md:w-[260px] md:h-[260px] bg-[#9BA8BC] rounded-full z-0 opacity-80 md:opacity-100"></div>
          
          <div className="relative z-10 w-[150px] sm:w-[180px] md:w-[320px] h-full flex items-end">
            {mainImg ? (
              <img 
                src={mainImg} 
                alt="Model" 
                className="w-full object-cover brightness-110 mask-fade-bottom"
                style={{
                  maskImage: 'linear-gradient(to bottom, black 70%, transparent 100%)',
                  WebkitMaskImage: 'linear-gradient(to bottom, black 70%, transparent 100%)'
                }}
              />
            ) : (
              <div className="w-full h-full bg-gray-100 rounded-t-full"></div>
            )}
          </div>
        </div>

        {/* Portfolio Text Styling */}
        <div className="mt-8 text-center relative z-20">
          <h2 className="text-[32px] md:text-[42px] font-bold capitalize tracking-tighter leading-none mb-8">
            <span className="text-[#00C2CB]">{title1}</span>
            <span className="text-[#050709]">{title2}</span>
          </h2>
          
          <button 
            onClick={() => onNavigate?.('portfolio')}
            className="border-2 border-[#00C2CB] text-[#00C2CB] font-bold text-[14px] py-4 px-10 md:px-14 rounded-full uppercase tracking-widest hover:bg-[#00C2CB] hover:text-white transition-all shadow-md active:scale-95"
          >
            CLICK HERE
          </button>
        </div>

      </div>
    </section>
  );
};

export default PortfolioTeaser;