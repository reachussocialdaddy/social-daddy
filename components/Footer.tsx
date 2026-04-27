import React, { useState } from 'react';
import { supabase } from '../lib/supabase.ts';

interface FooterProps {
  content?: any;
  onNavigate?: (view: string) => void;
}

const Footer: React.FC<FooterProps> = ({ content, onNavigate }) => {
  const newsletterTitle = content?.newsletterTitle || "";
  const bgText = content?.bgText || "";
  const socialLinks = content?.socialLinks || {};

  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || isSubmitting) return;

    setIsSubmitting(true);
    try {
      // 1. Save to Supabase
      await supabase.from('leads').insert([{
        email: email,
        source: 'newsletter_footer'
      }]);

      setIsSuccess(true);
      setEmail('');
      setTimeout(() => setIsSuccess(false), 5000);

      // 2. Send Email (Optional)
      try {
        const recipients = ['reachus@socialdaddy.io', 'pratishrupawate369@gmail.com'];
        for (const recipient of recipients) {
          await supabase.functions.invoke('resend-email', {
            body: {
              to: recipient,
              subject: `New Newsletter Subscription: ${email}`,
              text: `A new user has subscribed to the newsletter: ${email}`
            }
          });
        }
      } catch (emailErr) {
        console.warn('Newsletter email failed, but lead was saved:', emailErr);
      }
    } catch (err) {
      console.error('Error subscribing to newsletter:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!bgText && !newsletterTitle) return null;

  // Map display labels to internal view names
  const navItems = [
    { label: 'Home', view: 'home' },
    { label: 'About', view: 'about' },
    { label: 'Services', view: 'services' },
    { label: 'Work', view: 'portfolio' }, // Standardized: 'Work' always leads to 'portfolio'
    { label: 'Contact', view: 'contact' }
  ];

  return (
    <footer className="bg-black text-white pt-20 md:pt-32 pb-6 relative overflow-hidden">
      {/* City Skyline Silhouette */}
      <div className="absolute bottom-0 left-0 w-full h-32 md:h-40 opacity-10 pointer-events-none z-0">
        <svg viewBox="0 0 1000 100" preserveAspectRatio="none" className="w-full h-full fill-white">
          <rect x="10" y="60" width="30" height="40" />
          <rect x="50" y="40" width="40" height="60" />
          <rect x="100" y="70" width="20" height="30" />
          <rect x="130" y="20" width="35" height="80" />
          <rect x="175" y="50" width="25" height="50" />
          <rect x="210" y="30" width="45" height="70" />
          <rect x="265" y="65" width="20" height="35" />
          <rect x="300" y="10" width="40" height="90" />
          <rect x="350" y="45" width="30" height="55" />
          <rect x="390" y="35" width="25" height="65" />
          <rect x="425" y="55" width="35" height="45" />
          <rect x="470" y="15" width="45" height="85" />
          <rect x="525" y="60" width="20" height="40" />
          <rect x="555" y="40" width="35" height="60" />
          <rect x="600" y="75" width="25" height="25" />
          <rect x="635" y="25" width="40" height="75" />
          <rect x="685" y="55" width="30" height="45" />
          <rect x="725" y="10" width="35" height="90" />
          <rect x="770" y="65" width="25" height="35" />
          <rect x="805" y="35" width="40" height="65" />
          <rect x="855" y="50" width="30" height="50" />
          <rect x="895" y="20" width="45" height="80" />
          <rect x="950" y="70" width="20" height="30" />
          <rect x="980" y="40" width="20" height="60" />
        </svg>
      </div>

      <div className="container mx-auto px-6 max-w-7xl relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 md:gap-16 mb-20 md:mb-24 text-center md:text-left">
          {/* Newsletter Section */}
          <div className="lg:col-span-5 flex flex-col items-center md:items-start">
            <h4 className="text-[18px] md:text-[20px] font-black uppercase tracking-tight text-[#00C2CB] mb-6 md:mb-8">
              {newsletterTitle}
            </h4>
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row w-full max-w-md gap-3">
              <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={isSuccess ? "THANK YOU!" : "Enter email address..."} 
                className={`flex-grow bg-[#0F0F0F] border ${isSuccess ? 'border-green-500/50' : 'border-white/5'} px-6 py-4 rounded-lg text-white text-[14px] outline-none w-full transition-all`} 
              />
              <button 
                type="submit"
                disabled={isSubmitting || isSuccess}
                className="bg-[#00C2CB] text-white font-black px-8 py-4 rounded-lg uppercase tracking-widest text-[11px] shadow-lg hover:bg-white hover:text-black transition-all disabled:opacity-50"
              >
                {isSubmitting ? '...' : isSuccess ? 'DONE' : 'SUBSCRIBE'}
              </button>
            </form>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-4 lg:pl-12">
            <h4 className="text-[#00C2CB] text-[12px] font-black uppercase tracking-[0.3em] mb-6 md:mb-8">QUICK LINKS</h4>
            <div className="grid grid-cols-2 gap-x-4 gap-y-4">
              {navItems.map(item => (
                <button 
                  key={item.view} 
                  onClick={() => onNavigate?.(item.view)}
                  className="text-gray-400 hover:text-white text-left md:text-left transition-colors text-[13px] md:text-[14px] font-bold uppercase tracking-widest"
                >
                  {item.label}
                </button>
              ))}
              <button 
                onClick={() => onNavigate?.('home')}
                className="text-gray-400 hover:text-white text-[13px] md:text-[14px] font-bold uppercase tracking-widest text-left"
              >
                RESOURCES
              </button>
            </div>
          </div>

          {/* Social Links */}
          <div className="lg:col-span-3 flex flex-col items-center md:items-start">
            <h4 className="text-[#00C2CB] text-[12px] font-black uppercase tracking-[0.3em] mb-6 md:mb-8 text-center md:text-left">FOLLOW US</h4>
            <div className="flex gap-4">
              {Object.entries(socialLinks)
                .filter(([platform]) => !['twitter', 'x', 'x-twitter'].includes(platform.toLowerCase()))
                .map(([platform, url]) => (
                <a 
                  key={platform}
                  href={url as string} 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-gray-400 hover:bg-[#00C2CB] hover:text-white hover:border-[#00C2CB] transition-all"
                >
                  <span className="sr-only">{platform}</span>
                  <i className={`fab fa-${platform}`}></i>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Large Watermark Text */}
        <div className="text-center select-none pointer-events-none opacity-[0.05] mb-8 md:mb-12 px-4">
          <h2 className="text-[9vw] sm:text-[10vw] md:text-[9vw] font-black uppercase tracking-tighter leading-none whitespace-nowrap overflow-hidden">
            {bgText}
          </h2>
        </div>

        {/* Copyright */}
        <div className="pt-8 md:pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-[10px] md:text-[11px] text-gray-500 font-bold uppercase tracking-[0.2em] text-center">© 2025 {bgText}. ALL RIGHTS RESERVED.</p>
          <div className="flex gap-4">
             <button 
              onClick={() => onNavigate?.('privacy')}
              className="text-[10px] md:text-[11px] text-gray-500 hover:text-white uppercase font-bold tracking-widest transition-colors"
             >
               Privacy Policy
             </button>
             <button 
              onClick={() => onNavigate?.('terms')}
              className="text-[10px] md:text-[11px] text-gray-500 hover:text-white uppercase font-bold tracking-widest transition-colors"
             >
               Terms of Use
             </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;