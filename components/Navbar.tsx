import React, { useState } from 'react';

interface NavbarProps {
  content?: any;
  onNavigate?: (view: string) => void;
  currentView?: string;
}

const Navbar: React.FC<NavbarProps> = ({ content, onNavigate, currentView }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const logoText = content?.logoText || "";
  const logoUrl = content?.logoUrl;

  if (!logoText && !logoUrl) return null;
  
  const getButtonStyle = (view: string, isMobile: boolean = false) => {
    const isActive = currentView === view || (view === 'services' && currentView?.startsWith('service_detail'));
    
    if (isMobile) {
      return `text-[18px] font-black uppercase tracking-widest py-6 w-full text-center transition-all ${
        isActive ? 'text-white' : 'text-white/60 hover:text-white'
      }`;
    }

    return `text-[13px] font-semibold uppercase tracking-widest px-6 py-2.5 rounded-full transition-all duration-300 whitespace-nowrap ${
      isActive 
        ? 'bg-white text-[#00C2CB] shadow-md' 
        : 'text-white hover:bg-white/15'
    }`;
  };

  const handleMobileNav = (view: string) => {
    // Priority: Close menu first to ensure immediate UI response
    setIsMenuOpen(false);
    // Then trigger navigation
    if (onNavigate) {
      onNavigate(view);
    }
  };

  return (
    <>
      <div className="fixed top-4 md:top-6 left-0 right-0 z-[110] px-4 md:px-6">
        <nav className="container mx-auto max-w-6xl bg-[#00C2CB] rounded-full shadow-lg h-14 md:h-16 flex items-center justify-between px-5 md:px-8 transition-transform duration-500 hover:scale-[1.01]">
          {/* Logo Section */}
          <div className="flex items-center gap-1.5 md:gap-4 cursor-pointer" onClick={() => onNavigate?.('home')}>
            <div className="text-white flex items-center">
              {logoUrl ? (
                <img src={logoUrl} alt="Logo" className="w-8 h-8 md:w-10 md:h-10 object-contain" />
              ) : (
                <svg className="w-8 h-8 md:w-10 md:h-10" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20 30C20 24.4772 24.4772 20 30 20H70C75.5228 20 80 24.4772 80 30V70C80 75.5228 75.5228 80 70 80H30C24.4772 80 20 75.5228 20 70V30Z" stroke="currentColor" strokeWidth="6"/>
                  <text x="32" y="65" fill="currentColor" style={{ font: 'bold 30px Arial', letterSpacing: '-2px' }}>SD</text>
                  <g transform="translate(65, 15) rotate(15)">
                    <path d="M0 10 L15 0 L15 20 L0 10" fill="currentColor" />
                    <path d="M15 5 C20 0, 25 20, 15 15" fill="currentColor" />
                  </g>
                </svg>
              )}
            </div>
            <span className="font-black tracking-tighter text-lg md:text-xl text-white uppercase whitespace-nowrap">{logoText}</span>
          </div>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-2">
            <button onClick={() => onNavigate?.('home')} className={getButtonStyle('home')}>HOME</button>
            <button onClick={() => onNavigate?.('about')} className={getButtonStyle('about')}>ABOUT</button>
            <button onClick={() => onNavigate?.('portfolio')} className={getButtonStyle('portfolio')}>WORK</button>
            <button onClick={() => onNavigate?.('services')} className={getButtonStyle('services')}>SERVICES</button>
            <button onClick={() => onNavigate?.('contact')} className={getButtonStyle('contact')}>CONTACT</button>
          </div>

          {/* Mobile Hamburger Icon */}
          <button 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden flex flex-col justify-center items-center w-8 h-8 gap-1.5"
            aria-label="Toggle Menu"
          >
            <span className={`w-6 h-0.5 bg-white transition-all duration-300 ${isMenuOpen ? 'rotate-45 translate-y-2' : ''}`}></span>
            <span className={`w-6 h-0.5 bg-white transition-all duration-300 ${isMenuOpen ? 'opacity-0' : ''}`}></span>
            <span className={`w-6 h-0.5 bg-white transition-all duration-300 ${isMenuOpen ? '-rotate-45 -translate-y-2' : ''}`}></span>
          </button>
        </nav>
      </div>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-[105] bg-[#00C2CB] flex flex-col items-center justify-center animate-in fade-in duration-300">
          <div className="flex flex-col items-center w-full px-6">
            <button onClick={() => handleMobileNav('home')} className={getButtonStyle('home', true)}>HOME</button>
            <button onClick={() => handleMobileNav('about')} className={getButtonStyle('about', true)}>ABOUT</button>
            <button onClick={() => handleMobileNav('portfolio')} className={getButtonStyle('portfolio', true)}>WORK</button>
            <button onClick={() => handleMobileNav('services')} className={getButtonStyle('services', true)}>SERVICES</button>
            <button onClick={() => handleMobileNav('contact')} className={getButtonStyle('contact', true)}>CONTACT</button>
            
            <button 
              onClick={() => setIsMenuOpen(false)}
              className="mt-12 w-16 h-16 rounded-full border-2 border-white/20 flex items-center justify-center text-white text-2xl"
            >
              ×
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;