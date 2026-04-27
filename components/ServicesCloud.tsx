import React from 'react';

interface ServicesProps {
  content?: any;
  onNavigate?: (view: string, id: string) => void;
}

const ServicesCloud: React.FC<ServicesProps> = ({ content, onNavigate }) => {
  const logoLine1 = String(content?.logoLine1 || "");
  const logoLine2 = String(content?.logoLine2 || "");
  
  if (!logoLine1 && !content?.s1) return null;

  // Mapping each service label to its corresponding ID from the Services List
  const mainServices = [
    { 
      id: "social-media-marketing",
      label: String(content?.s1 || "SOCIAL MEDIA MARKETING"), 
      color: "from-blue-400 to-indigo-600", 
      pos: "top-[-90px] md:top-[-110px] left-[-10px] md:left-[-120px]" 
    },
    { 
      id: "web-design",
      label: String(content?.s2 || "WEB DESIGN"), 
      color: "from-blue-500 to-purple-600", 
      pos: "top-[-35px] md:top-[-45px] right-[-50px] md:right-[-180px]" 
    },
    { 
      id: "search-engine-optimization", 
      label: String(content?.s3 || "SEARCH ENGINE OPTIMIZATION (SEO)"), 
      color: "from-blue-600 to-indigo-800", 
      pos: "top-[90px] md:top-[100px] right-[-60px] md:right-[-200px]" 
    },
    { 
      id: "brand-designing", 
      label: String(content?.s4 || "BRAND DESIGNING"), 
      color: "from-cyan-400 to-indigo-600", 
      pos: "bottom-[-90px] md:bottom-[-110px] left-1/2 -translate-x-1/2" 
    },
    { 
      id: "video-production",
      label: String(content?.s5 || "VIDEO PRODUCTION"), 
      color: "from-blue-500 to-cyan-600", 
      pos: "bottom-[-35px] md:bottom-[-45px] left-[-70px] md:left-[-220px]" 
    },
    { 
      id: "marketing",
      label: String(content?.s6 || "MARKETING"), 
      color: "from-pink-500 to-purple-600", 
      pos: "top-[25px] md:top-[35px] left-[-70px] md:left-[-220px]" 
    },
  ].filter(s => s.label !== "");

  return (
    <section className="pt-12 pb-40 md:pt-16 md:pb-60 bg-white relative overflow-hidden flex flex-col items-center">
      <h2 className="text-center text-[28px] md:text-[32px] font-bold capitalize tracking-tighter mb-24 md:mb-32 text-[#050709]">
        Our Services
      </h2>
      
      <div className="relative w-48 h-24 md:w-80 md:h-40">
        <div className="absolute inset-[-100px] md:inset-[-150px] opacity-10 pointer-events-none">
          <div className="w-full h-full bg-[radial-gradient(circle_at_center,_#00C2CB_0%,_transparent_70%)] blur-3xl"></div>
        </div>

        <div className="absolute inset-0 bg-white rounded-[100px] shadow-2xl z-20 flex items-center justify-center border-4 border-gray-50 overflow-hidden px-4">
          <div className="text-center scale-75 md:scale-100">
            <h3 className="text-2xl md:text-3xl font-bold capitalize tracking-tighter leading-none">{logoLine1}</h3>
            <h3 className="text-2xl md:text-3xl font-bold capitalize tracking-tighter leading-none" dangerouslySetInnerHTML={{ __html: logoLine2 }} />
          </div>
        </div>

        {mainServices.map((service, i) => (
          <div 
            key={i} 
            onClick={() => onNavigate?.('service_detail', service.id)}
            className={`absolute ${service.pos} z-30 group cursor-pointer transform hover:scale-110 transition-transform duration-300`}
          >
            <div className={`bg-gradient-to-r ${service.color} text-white px-3 md:px-8 py-1.5 md:py-4 rounded-[30px] md:rounded-[40px] shadow-xl flex items-center justify-center ring-1 ring-white/10 ring-inset bg-no-repeat`}>
              <span className="text-[9px] md:text-[14px] font-bold uppercase tracking-widest text-center whitespace-nowrap">{service.label}</span>
            </div>
            {/* Connecting lines - hidden on mobile for cleaner look */}
            <div className="hidden md:block absolute w-px h-16 bg-gradient-to-b from-gray-200 to-transparent left-1/2 -top-16 opacity-30 group-hover:opacity-100 transition-opacity"></div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default ServicesCloud;