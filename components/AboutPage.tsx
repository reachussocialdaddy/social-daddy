import React from 'react';

interface AboutProps {
  content?: any;
  onOpenCollaboration?: () => void;
}

const AboutPage: React.FC<AboutProps> = ({ content, onOpenCollaboration }) => {
  const introTitle = String(content?.introTitle || "");
  const introText = String(content?.introText || "");
  const introImg = content?.introImg;
  
  const whyUsTitle = String(content?.whyUsTitle || "");
  const whyUsItems = Array.isArray(content?.whyUsItems) ? content.whyUsItems : [];

  const teamTitle = String(content?.teamTitle || "");
  
  let rawTeam = content?.teamMembers || content?.items;
  let teamMembers = Array.isArray(rawTeam) ? rawTeam : [];
  
  if (teamMembers.length === 0 && !introTitle) return null;

  const marqueeMembers = [...teamMembers, ...teamMembers, ...teamMembers];

  const titleParts = introTitle.split(' ');
  const firstWord = titleParts[0] || "Crafting";
  const restOfTitle = titleParts.slice(1).join(' ');

  return (
    <div className="bg-white">
      {/* Intro Section */}
      <section className="pt-24 md:pt-40 pb-12 md:pb-24 px-6">
        <div className="container mx-auto max-w-7xl">
          <div className="flex flex-col lg:flex-row items-center gap-10 md:gap-16 text-center lg:text-left">
            <div className="w-full lg:w-1/2 order-2 lg:order-1">
              <h1 className="text-[28px] sm:text-[32px] md:text-[48px] font-bold capitalize tracking-tighter leading-[1.1] text-[#050709] mb-6 md:mb-8">
                <span className="text-[#00C2CB]">{firstWord}</span><br />
                {restOfTitle}
              </h1>
              <p className="text-gray-400 font-medium normal-case tracking-tight text-[15px] md:text-[18px] leading-[1.7] max-w-lg mx-auto lg:mx-0 mb-8 md:mb-10 whitespace-pre-wrap">
                {introText}
              </p>
              <button 
                onClick={onOpenCollaboration}
                className="bg-[#00C2CB] text-white font-bold text-[14px] py-4 px-10 rounded-full uppercase tracking-widest shadow-lg hover:bg-black transition-all"
              >
                LET'S COLLABORATE
              </button>
            </div>
            <div className="w-full lg:w-1/2 order-1 lg:order-2">
              <div className="relative rounded-[2rem] md:rounded-[3rem] overflow-hidden shadow-2xl border-4 md:border-8 border-gray-50 aspect-[4/3]">
                {introImg ? (
                  <img src={introImg} alt="About Social Daddy" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                    <span className="text-gray-300">Social Daddy</span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Us Section */}
      <section className="py-20 md:py-24 bg-[#050709] rounded-[2rem] md:rounded-[4rem] mx-4 md:mx-6 overflow-hidden">
        <div className="container mx-auto px-6 max-w-7xl">
          <h2 className="text-center text-[26px] md:text-[32px] font-bold capitalize tracking-tighter text-white mb-16 md:mb-20">
            {whyUsTitle}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {whyUsItems.map((item: any, i: number) => (
              <div key={i} className="text-center group">
                <div className="w-16 h-16 md:w-20 md:h-20 bg-[#00C2CB] rounded-2xl md:rounded-3xl flex items-center justify-center mx-auto mb-6 md:mb-8 shadow-xl shadow-[#00C2CB]/20 transform group-hover:rotate-12 transition-transform">
                  <span className="text-white text-xl md:text-2xl font-bold">0{i+1}</span>
                </div>
                <h3 className="text-white font-bold text-[18px] md:text-[22px] capitalize tracking-tighter mb-4">{item.title}</h3>
                <p className="text-gray-500 font-medium normal-case text-[15px] md:text-[16px] tracking-tight leading-[1.7] whitespace-pre-wrap">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Meet Our Team Marquee Section */}
      <section className="py-24 md:py-32 overflow-hidden bg-white">
        <div className="container mx-auto px-6 max-w-7xl mb-16 md:mb-20 text-center">
          <h2 className="text-[26px] md:text-[32px] font-bold capitalize tracking-tighter text-[#050709]">
            {teamTitle}
          </h2>
          <p className="text-[#00C2CB] text-[12px] md:text-[14px] font-bold uppercase tracking-[0.4em] mt-4">THE ARCHITECTS OF YOUR BRAND</p>
        </div>

        <div className="relative group">
          <div className="flex w-fit animate-marquee-slow group-hover:pause">
            {marqueeMembers.map((member: any, i: number) => (
              <div 
                key={i} 
                className="flex-shrink-0 w-[200px] sm:w-[240px] md:w-[320px] mx-4 sm:mx-6 md:mx-8 flex flex-col items-center group/card"
              >
                <div className="w-full aspect-square rounded-[2rem] md:rounded-[3rem] overflow-hidden shadow-2xl mb-6 md:mb-8 border border-gray-100 relative">
                  {(member.img || member.image) ? (
                    <img 
                      src={member.img || member.image} 
                      alt={member.name} 
                      className="w-full h-full object-cover grayscale group-hover/card:grayscale-0 transition-all duration-700 scale-110 group-hover/card:scale-100" 
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                      <span className="text-gray-300 font-bold text-4xl">{member.name?.charAt(0)}</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity duration-500"></div>
                </div>
                <h4 className="text-[#050709] font-bold text-[18px] md:text-[20px] capitalize tracking-tighter">{member.name}</h4>
                <p className="text-[#00C2CB] font-bold text-[12px] md:text-[14px] uppercase tracking-[0.3em] mt-1 text-center">{member.role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes marquee-slow {
          0% { transform: translateX(0); }
          100% { transform: translateX(-33.333%); }
        }
        .animate-marquee-slow {
          animation: marquee-slow 40s linear infinite;
        }
        .pause {
          animation-play-state: paused;
        }
      `}} />
    </div>
  );
};

export default AboutPage;