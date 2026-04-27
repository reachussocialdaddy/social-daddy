import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar.tsx';
import Hero from './components/Hero.tsx';
import WhatWeDo from './components/WhatWeDo.tsx';
import ClientLogos from './components/ClientLogos.tsx';
import Showcase4K from './components/Showcase4K.tsx';
import Stats from './components/Stats.tsx';
import CaseStudies from './components/CaseStudies.tsx';
import PortfolioTeaser from './components/PortfolioTeaser.tsx';
import ServicesCloud from './components/ServicesCloud.tsx';
import BlogGrid from './components/BlogGrid.tsx';
import BlogDetail from './components/BlogDetail.tsx';
import Footer from './components/Footer.tsx';
import AdminPanel from './components/AdminPanel.tsx';
import AboutPage from './components/AboutPage.tsx';
import PortfolioPage from './components/PortfolioPage.tsx';
import ServicesPage from './components/ServicesPage.tsx';
import ServiceDetail from './components/ServiceDetail.tsx';
import ContactPage from './components/ContactPage.tsx';
import PolicyPage from './components/PolicyPage.tsx';
import ConsultationModal from './components/ConsultationModal.tsx';
import CollaborationModal from './components/CollaborationModal.tsx';
import AIChat from './components/AIChat.tsx';
import LeadPopup from './components/LeadPopup.tsx';
import { fetchSiteContent } from './lib/supabase.ts';

export default function App() {
  const [content, setContent] = useState<any>({});
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isConsultationOpen, setIsConsultationOpen] = useState(false);
  const [isCollaborationOpen, setIsCollaborationOpen] = useState(false);
  const [isAIChatOpen, setIsAIChatOpen] = useState(false);
  const [currentView, setCurrentView] = useState<string>('home');
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);
  const [selectedBlogId, setSelectedBlogId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadContent = async () => {
    try {
      // Check for hydrated data from server
      const initialData = (window as any).__INITIAL_DATA__;
      if (initialData && typeof initialData === 'object' && Object.keys(initialData).length > 0) {
        setContent(initialData);
        setIsLoading(false);
        delete (window as any).__INITIAL_DATA__;
        return;
      }

      const data = await fetchSiteContent();
      
      if (data && typeof data === 'object' && Object.keys(data).length > 0) {
        setContent(data);
      }
    } catch (err) {
      console.error("Content load failed:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const parseUrl = useCallback(() => {
    const path = window.location.pathname.split('/').filter(Boolean);
    
    if (path.length === 0) {
      setCurrentView('home');
      setSelectedServiceId(null);
      setSelectedBlogId(null);
    } else if (path[0] === 'admin') {
      setIsAdminOpen(true);
      setCurrentView('home');
      setSelectedServiceId(null);
      setSelectedBlogId(null);
    } else if (path[0] === 'services') {
      if (path[1]) {
        setCurrentView('service_detail');
        setSelectedServiceId(path[1]);
      } else {
        setCurrentView('services');
        setSelectedServiceId(null);
      }
      setSelectedBlogId(null);
    } else if (path[0] === 'blog') {
      if (path[1]) {
        setCurrentView('blog_detail');
        setSelectedBlogId(path[1]);
      } else {
        setCurrentView('home');
        setSelectedBlogId(null);
      }
      setSelectedServiceId(null);
    } else if (path[0] === 'work' || path[0] === 'portfolio') {
      setCurrentView('portfolio');
      setSelectedServiceId(null);
      setSelectedBlogId(null);
    } else {
      setCurrentView(path[0]);
      setSelectedServiceId(null);
      setSelectedBlogId(null);
    }
  }, []);

  useEffect(() => {
    loadContent();

    parseUrl();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.key.toLowerCase() === 'a') {
        setIsAdminOpen(prev => {
          const newState = !prev;
          if (newState) {
            window.history.pushState({}, '', '/admin');
          } else {
            // Go back to home or previous view if we were on /admin
            if (window.location.pathname === '/admin') {
              window.history.pushState({}, '', '/');
            }
          }
          return newState;
        });
      }
    };
    
    const handlePopState = () => {
      parseUrl();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('popstate', handlePopState);
    };
  }, [parseUrl]);

  const getSelectedService = useCallback(() => {
    if (!selectedServiceId) return null;
    const servicesList = content?.services_list;
    const items = Array.isArray(servicesList?.items) ? servicesList.items : [];
    
    const found = items.find((s: any) => s && s.id === selectedServiceId);
    if (found) return found;

    // Default content for common services if not in database
    const defaults: Record<string, any> = {
      'social-media-marketing': {
        title: 'SOCIAL MEDIA MARKETING',
        desc: 'We help brands grow on social media through strategic content, high-engagement creatives, and performance-driven ad campaigns.',
        content: '<h2>Strategic Social Growth</h2><p>Our social media marketing services are designed to build a strong community around your brand. We handle everything from content creation to community management and paid advertising.</p>'
      },
      'web-design': {
        title: 'WEB DESIGN',
        desc: 'We design modern, responsive, and conversion-focused websites that deliver a seamless user experience and strengthen your digital presence.',
        content: '<h2>Modern Web Solutions</h2><p>Your website is your digital storefront. We create stunning, high-performance websites that not only look great but also convert visitors into customers.</p>'
      },
      'video-production': {
        title: 'VIDEO PRODUCTION',
        desc: 'We create engaging and high-impact videos that capture attention, boost engagement, and improve marketing performance across all platforms.',
        content: '<h2>Visual Storytelling</h2><p>From brand stories to product demos, our video production team creates cinematic content that resonates with your audience and drives results.</p>'
      },
      'brand-designing': {
        title: 'BRAND DESIGNING',
        desc: 'We build strong and consistent brand identities that make your business recognizable, trustworthy, and memorable.',
        content: '<h2>Identity & Design</h2><p>A great brand starts with a great identity. We help you define your voice, values, and visual language to stand out in a crowded market.</p>'
      },
      'search-engine-optimization': {
        title: 'SEARCH ENGINE OPTIMIZATION (SEO)',
        desc: 'We improve your website\'s visibility on search engines to drive organic traffic, quality leads, and long-term growth.',
        content: '<p>Search Engine Optimization is essential for businesses that want sustainable online growth. Social Daddy provides comprehensive SEO solutions, including keyword research, on-page optimization, technical SEO, content optimization, and local SEO.</p><p>We follow ethical and data-driven SEO practices to improve search rankings and increase organic traffic. Our focus is on long-term results that bring consistent leads and higher conversion rates, helping your business stay ahead of competitors on Google.</p>'
      },
      'marketing': {
        title: 'MARKETING',
        desc: 'Comprehensive marketing strategies tailored to your business goals, combining traditional and digital approaches for maximum impact.',
        content: '<h2>Integrated Marketing</h2><p>Our marketing services cover the full spectrum of digital growth. We help you reach the right audience at the right time with the right message.</p>'
      }
    };

    if (defaults[selectedServiceId]) {
      return { id: selectedServiceId, ...defaults[selectedServiceId] };
    }

    return { 
      id: selectedServiceId, 
      title: typeof selectedServiceId === 'string' ? selectedServiceId.replace(/-/g, ' ').toUpperCase() : 'SERVICE',
      desc: "" 
    };
  }, [content, selectedServiceId]);

  // Effect to manage Meta Tags dynamically
  useEffect(() => {
    if (isLoading) return;

    const metadata = content?.metadata || {};
    const viewBase = currentView === 'service_detail' ? 'services' : 
                     currentView === 'blog_detail' ? 'blog' : 
                     currentView;

    // 1. Update Title
    let pageTitle = metadata[`${viewBase}_title`] || "Social Daddy | Leading Creative Agency";
    
    if (currentView === 'service_detail' && selectedServiceId) {
      const service = getSelectedService();
      if (service?.title) pageTitle = `${service.title} | Social Daddy`;
    }
    document.title = pageTitle;

    // 2. Update Meta Description
    let pageDesc = metadata[`${viewBase}_description`] || "High-performance creative agency clone with CMS, Cloudinary, and bold modern UI.";
    if (currentView === 'service_detail' && selectedServiceId) {
      const service = getSelectedService();
      if (service?.desc) pageDesc = service.desc;
    }

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', pageDesc);

    // 3. Handle Custom Head HTML Injection
    const customHead = metadata[`${viewBase}_head`];
    const injectionId = 'sd-custom-head-injection';
    let existingInjection = document.getElementById(injectionId);
    
    if (existingInjection) {
      existingInjection.remove();
    }

    if (customHead && typeof customHead === 'string') {
      try {
        const nodes = document.createRange().createContextualFragment(customHead);
        const container = document.createElement('div');
        container.id = injectionId;
        container.style.display = 'none';
        container.appendChild(nodes);
        document.head.appendChild(container);
      } catch (err) {
        console.warn("Custom head HTML injection failed:", err);
      }
    }

  }, [currentView, selectedServiceId, content, isLoading, getSelectedService]);

  const navigateTo = (view: string, id?: string) => {
    const targetView = (view === 'work' ? 'portfolio' : view) || 'home';
    let newPath = '/';

    if (targetView === 'home') {
      newPath = '/';
    } else if (view === 'service_detail' && id) {
      newPath = `/services/${id}`;
    } else if (view === 'blog_detail' && id) {
      newPath = `/blog/${id}`;
    } else {
      newPath = `/${targetView}`;
    }
    
    setCurrentView(targetView);
    if (view === 'service_detail' && id) {
      setSelectedServiceId(id);
    } else if (view === 'blog_detail' && id) {
      setSelectedBlogId(id);
    } else {
      setSelectedServiceId(null);
      setSelectedBlogId(null);
    }

    window.history.pushState({}, '', newPath);
    window.scrollTo(0, 0);
  };

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentView, selectedServiceId, selectedBlogId]);

  const getSelectedBlog = () => {
    const blogs = content?.blog?.items;
    const items = Array.isArray(blogs) ? blogs : [];
    return items.find((b: any, idx: number) => (b.id === selectedBlogId || idx.toString() === selectedBlogId));
  };

  if (isLoading) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#050709]">
        <div className="w-12 h-12 border-4 border-[#00C2CB] border-t-transparent rounded-full animate-spin mb-4"></div>
        <div className="text-white text-[10px] font-black tracking-widest uppercase opacity-50">Initializing Social Daddy</div>
      </div>
    );
  }

  const renderContent = () => {
    if (!isLoading && Object.keys(content).length === 0) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-[#050709] px-6 text-center">
          <div className="w-16 h-16 bg-[#00C2CB]/10 rounded-full flex items-center justify-center mb-6">
            <svg className="w-8 h-8 text-[#00C2CB]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-white text-xl font-bold mb-2">No Content Found</h2>
          <p className="text-white/50 text-sm max-w-xs mb-8">Please ensure your Supabase database is connected and contains data in the 'site_sections' table.</p>
          <button 
            onClick={() => {
              setIsAdminOpen(true);
              window.history.pushState({}, '', '/admin');
            }}
            className="bg-[#00C2CB] text-white px-8 py-3 rounded-full font-bold uppercase tracking-widest text-[12px]"
          >
            Open Admin Panel
          </button>
        </div>
      );
    }

    try {
      switch (currentView) {
        case 'about':
          return <AboutPage content={content?.about} onOpenCollaboration={() => setIsCollaborationOpen(true)} />;
        case 'portfolio':
          return <PortfolioPage content={content?.portfolio} />;
        case 'contact':
          return <ContactPage content={content?.contact} />;
        case 'services':
          return (
            <ServicesPage 
              content={content?.services_list} 
              onSelectService={(id) => navigateTo('service_detail', id)} 
            />
          );
        case 'service_detail': {
          const service = getSelectedService();
          if (!service) return <div className="pt-40 text-center">Service not found.</div>;
          return (
            <ServiceDetail 
              service={service} 
              onBack={() => navigateTo('services')} 
              onOpenConsultation={() => setIsConsultationOpen(true)}
            />
          );
        }
        case 'blog_detail': {
          const blog = getSelectedBlog();
          if (!blog) return <div className="pt-40 text-center">Blog post not found.</div>;
          return <BlogDetail post={blog} onBack={() => navigateTo('home')} />;
        }
        case 'privacy':
          return <PolicyPage content={content?.privacy} onBack={() => navigateTo('home')} />;
        case 'terms':
          return <PolicyPage content={content?.terms} onBack={() => navigateTo('home')} />;
        case 'home':
        default:
          return (
            <>
              <Hero content={content?.hero} />
              <WhatWeDo 
                content={content?.whatwedo} 
                onNavigate={navigateTo}
                onOpenConsultation={() => setIsConsultationOpen(true)}
              />
              <ClientLogos content={content?.clientlogos} />
              <Showcase4K content={content?.showcase} />
              <Stats content={content?.stats} />
              <CaseStudies content={content?.casestudies} />
              <PortfolioTeaser content={content?.portfolio_teaser} onNavigate={navigateTo} />
              <ServicesCloud 
                content={content?.services} 
                onNavigate={(view, id) => navigateTo(view, id)}
              />
              <BlogGrid content={content?.blog} onSelectBlog={(id) => navigateTo('blog_detail', id)} />
            </>
          );
      }
    } catch (error) {
      console.error("Critical rendering error:", error);
      return (
        <div className="min-h-screen flex items-center justify-center pt-24 px-6 text-center">
          <div>
            <h2 className="text-[24px] font-bold text-[#050709] mb-4">Something went wrong.</h2>
            <button onClick={() => navigateTo('home')} className="bg-[#00C2CB] text-white px-8 py-3 rounded-full font-bold">Return Home</button>
          </div>
        </div>
      );
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#050709] overflow-x-hidden selection:bg-[#00C2CB] selection:text-white">
      <Navbar 
        content={content?.navbar} 
        onNavigate={navigateTo} 
        currentView={currentView} 
      />
      
      <main className="animate-in fade-in duration-700">
        {renderContent()}
      </main>

      <Footer content={content?.footer} onNavigate={navigateTo} />

      <button 
        onClick={() => setIsAIChatOpen(true)}
        className="fixed bottom-6 right-6 md:bottom-8 md:right-8 w-14 h-14 md:w-16 md:h-16 bg-[#00C2CB] rounded-full shadow-2xl flex items-center justify-center text-white text-xl md:text-2xl z-[150] hover:scale-110 active:scale-95 transition-all animate-bounce-slow"
        aria-label="Open AI Chat"
      >
        <i className="fa-solid fa-comments"></i>
        <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 border-2 border-white rounded-full"></span>
      </button>

      <ConsultationModal 
        isOpen={isConsultationOpen} 
        onClose={() => setIsConsultationOpen(false)} 
      />

      <CollaborationModal 
        isOpen={isCollaborationOpen} 
        onClose={() => setIsCollaborationOpen(false)} 
      />

      <AIChat 
        isOpen={isAIChatOpen} 
        onClose={() => setIsAIChatOpen(false)} 
      />

      <LeadPopup />

      {isAdminOpen && (
        <AdminPanel 
          content={content} 
          onRefresh={loadContent} 
          onClose={() => {
            setIsAdminOpen(false);
            if (window.location.pathname === '/admin') {
              window.history.pushState({}, '', '/');
            }
          }} 
        />
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .animate-bounce-slow {
          animation: bounce-slow 3s infinite ease-in-out;
        }
      `}} />
    </div>
  );
}