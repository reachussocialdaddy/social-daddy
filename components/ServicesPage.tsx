import React from 'react';

interface ServiceItem {
  id: string;
  title: string;
  desc: string;
}

interface ServicesPageProps {
  content?: { items?: ServiceItem[] };
  onSelectService: (id: string) => void;
}

const ServicesPage: React.FC<ServicesPageProps> = ({ content, onSelectService }) => {
  const items = Array.isArray(content?.items) ? content.items : [];

  // Default services to ensure they always appear if not in database
  const defaultServices: ServiceItem[] = [
    {
      id: 'social-media-marketing',
      title: 'SOCIAL MEDIA MARKETING',
      desc: 'We help brands grow on social media through strategic content, high-engagement creatives, and performance-driven ad campaigns.'
    },
    {
      id: 'web-design',
      title: 'WEB DESIGN',
      desc: 'We design modern, responsive, and conversion-focused websites that deliver a seamless user experience and strengthen your digital presence.'
    },
    {
      id: 'video-production',
      title: 'VIDEO PRODUCTION',
      desc: 'We create engaging and high-impact videos that capture attention, boost engagement, and improve marketing performance across all platforms.'
    },
    {
      id: 'brand-designing',
      title: 'BRAND DESIGNING',
      desc: 'We build strong and consistent brand identities that make your business recognizable, trustworthy, and memorable.'
    },
    {
      id: 'search-engine-optimization',
      title: 'SEARCH ENGINE OPTIMIZATION (SEO)',
      desc: 'We improve your website\'s visibility on search engines to drive organic traffic, quality leads, and long-term growth.'
    },
    {
      id: 'marketing',
      title: 'MARKETING',
      desc: 'Comprehensive marketing strategies tailored to your business goals, combining traditional and digital approaches for maximum impact.'
    }
  ];

  // Merge: Use database items if they exist, otherwise use defaults for the 6 main ones
  const mergedServices = [...items];
  
  defaultServices.forEach(def => {
    if (!mergedServices.find(s => s.id === def.id)) {
      mergedServices.push(def);
    }
  });

  const services = mergedServices;

  if (services.length === 0) {
    return (
      <div className="bg-[#F8FAFB] min-h-screen pt-40 pb-24 flex items-center justify-center">
        <p className="text-gray-300 font-bold uppercase tracking-widest text-[14px]">NO SERVICES CONFIGURED</p>
      </div>
    );
  }

  return (
    <div className="bg-[#F8FAFB] min-h-screen pt-40 pb-24">
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="text-center mb-20">
          <h1 className="text-[34px] md:text-[48px] font-bold capitalize tracking-tighter leading-none text-[#050709]">
            Core <span className="text-[#00C2CB]">Services</span>
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <div 
              key={index}
              onClick={() => onSelectService(service.id)}
              className="bg-white rounded-[2rem] md:rounded-[3rem] p-8 md:p-12 shadow-[0_20px_50px_rgba(0,0,0,0.04)] border border-gray-100 flex flex-col justify-between group cursor-pointer hover:shadow-[0_30px_70px_rgba(0,0,0,0.08)] transition-all duration-500 hover:-translate-y-2 min-h-[320px] md:min-h-[380px]"
            >
              <div>
                <h3 className="text-[20px] md:text-[22px] font-bold capitalize tracking-tight text-[#050709] leading-tight mb-6">
                  {service.title}
                </h3>
                <p className="text-gray-400 font-medium text-[16px] normal-case tracking-tight leading-[1.6] line-clamp-4">
                  {service.desc}
                </p>
              </div>
              
              <div className="mt-10">
                <div className="w-12 h-12 bg-[#F8FAFB] group-hover:bg-[#00C2CB] rounded-full flex items-center justify-center transition-all duration-300">
                  <svg className="w-5 h-5 text-[#00C2CB] group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M17 8l4 4m0 0l-4 4m4-4H3"></path>
                  </svg>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ServicesPage;