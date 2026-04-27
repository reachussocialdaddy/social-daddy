import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface PortfolioProps {
  content?: any;
}

const getDriveEmbedUrl = (url: any) => {
  if (!url || typeof url !== 'string' || !url.includes('drive.google.com')) return null;
  try {
    const folderIdMatch = url.match(/\/folders\/([a-zA-Z0-9_-]+)/);
    if (folderIdMatch && folderIdMatch[1]) {
      return `https://drive.google.com/embeddedfolderview?id=${folderIdMatch[1]}#grid`;
    }
  } catch (e) { console.error("Drive Folder URL parse error", e); }
  return null;
};

const PortfolioPage: React.FC<PortfolioProps> = ({ content }) => {
  const categories = content?.categories || [];
  
  const [activeCategoryId, setActiveCategoryId] = useState<string>("");
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!activeCategoryId && categories.length > 0) {
      setActiveCategoryId(categories[0]?.id || "");
    }
  }, [categories, activeCategoryId]);

  const activeCategory = (activeCategoryId ? categories.find((cat: any) => cat.id === activeCategoryId) : null) || categories[0] || { folders: [] };
  const folders = activeCategory?.folders || [];
  const activeFolder = (activeFolderId ? folders.find((f: any) => f.id === activeFolderId) : null) || null;
  const mediaType = activeFolder?.mediaType || 'images';
  const driveEmbedUrl = activeFolder?.driveUrl ? getDriveEmbedUrl(activeFolder.driveUrl) : null;

  const manualItems = activeFolder?.items?.filter((item: any) => item.type === 'upload') || [];
  const hasManualItems = manualItems.length > 0;

  const handleNext = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (selectedImageIndex !== null && manualItems.length > 0) {
      setSelectedImageIndex((selectedImageIndex + 1) % manualItems.length);
    }
  };

  const handlePrev = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (selectedImageIndex !== null && manualItems.length > 0) {
      setSelectedImageIndex((selectedImageIndex - 1 + manualItems.length) % manualItems.length);
    }
  };

  useEffect(() => {
    if (selectedImageIndex !== null) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [selectedImageIndex]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedImageIndex === null) return;
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'Escape') setSelectedImageIndex(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedImageIndex, manualItems.length]);

  if (!categories || categories.length === 0) {
    return (
      <div className="bg-white min-h-screen pt-40 pb-24 flex items-center justify-center">
        <p className="text-gray-300 font-bold uppercase tracking-widest text-[14px]">NO PORTFOLIO CONTENT CONFIGURED</p>
      </div>
    );
  }

  return (
    <div className="bg-[#F9F9F9] min-h-screen pt-32 pb-24">
      <div className="container mx-auto px-4 md:px-6 max-w-[1400px]">
        
        <div className="text-center mb-12 md:mb-20">
          <h1 className="text-[32px] md:text-[48px] font-black tracking-tighter leading-none text-[#191919] mb-4">
            Work
          </h1>
          <p className="text-gray-500 font-medium text-sm md:text-base max-w-2xl mx-auto mb-10">
            Explore our creative journey through curated projects and digital experiences.
          </p>

          {/* Categories Tabs - Centered and Wrapped */}
          <div className="flex flex-wrap justify-center gap-3 md:gap-4">
            {categories.map((cat: any) => (
              <button
                key={cat.id || Math.random().toString()}
                onClick={() => {
                  setActiveCategoryId(cat.id);
                  setActiveFolderId(null); 
                }}
                className={`flex-shrink-0 relative group overflow-hidden px-6 py-3 rounded-xl transition-all duration-500 border ${
                  activeCategoryId === cat.id 
                    ? 'bg-[#191919] text-white border-[#191919] shadow-xl' 
                    : 'bg-white text-[#191919] border-gray-200 hover:border-[#191919]'
                }`}
              >
                {cat.thumbnail ? (
                  <div className="absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity">
                    <img src={cat.thumbnail} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                ) : null}
                <span className="relative z-10 text-[12px] md:text-[14px] font-black uppercase tracking-widest">
                  {cat.title}
                </span>
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {!activeFolderId || !activeFolder ? (
            <motion.div 
              key="grid"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8"
            >
              {folders.map((folder: any, idx: number) => (
                <motion.div 
                  key={folder.id || idx}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.05 }}
                  onClick={() => setActiveFolderId(folder.id)}
                  className="group cursor-pointer"
                >
                  <div className="relative aspect-[4/3] bg-gray-100 rounded-xl overflow-hidden mb-4 shadow-sm group-hover:shadow-2xl transition-all duration-500">
                    {folder.thumbnail ? (
                      <img 
                        src={folder.thumbnail} 
                        alt={folder.name} 
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
                        <svg className="w-12 h-12 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                    
                    {/* Overlay on hover */}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center">
                      <div className="bg-white text-[#191919] px-6 py-2 rounded-full text-[12px] font-black uppercase tracking-widest transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                        View Project
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-start justify-between px-1">
                    <div>
                      <h3 className="text-[16px] md:text-[18px] font-bold text-[#191919] group-hover:text-[#00C2CB] transition-colors leading-tight mb-1">
                        {folder?.name || "Untitled Project"}
                      </h3>
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded-full bg-[#00C2CB] flex items-center justify-center text-[8px] text-white font-bold">SD</div>
                        <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Social Daddy</span>
                      </div>
                    </div>
                    <div className="text-[10px] font-black text-gray-300 uppercase tracking-widest bg-gray-100 px-2 py-1 rounded">
                      {folder?.mediaType === 'videos' ? 'Video' : 'Gallery'}
                    </div>
                  </div>
                </motion.div>
              ))}
              
              {folders.length === 0 && (
                <div className="col-span-full py-32 text-center bg-white rounded-3xl border border-dashed border-gray-200">
                   <p className="text-gray-300 font-bold uppercase tracking-widest text-[14px]">NO PROJECTS FOUND IN THIS CATEGORY.</p>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div 
              key="detail"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="bg-white rounded-[2rem] md:rounded-[3rem] shadow-2xl border border-gray-100 overflow-hidden min-h-[85vh] flex flex-col"
            >
              {/* Header section */}
              <div className="px-6 md:px-12 py-6 md:py-8 border-b border-gray-50 flex items-center justify-between bg-white sticky top-0 z-20">
                 <div className="flex items-center gap-4 md:gap-6">
                    <button 
                      onClick={() => setActiveFolderId(null)}
                      className="w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center bg-gray-50 text-[#191919] hover:bg-[#191919] hover:text-white transition-all active:scale-90"
                    >
                      <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                      </svg>
                    </button>
                    
                    <div>
                      <h2 className="text-[18px] md:text-[24px] font-black tracking-tighter text-[#191919] leading-tight">
                        {activeFolder?.name}
                      </h2>
                      <p className="text-[10px] font-bold text-[#00C2CB] uppercase tracking-widest">
                        {mediaType} • Social Daddy
                      </p>
                    </div>
                 </div>

                 <button 
                  onClick={() => setActiveFolderId(null)}
                  className="bg-[#191919] text-white px-6 md:px-8 py-3 rounded-xl text-[11px] font-black uppercase tracking-widest hover:bg-[#00C2CB] transition-all shadow-lg active:scale-95"
                 >
                   BACK
                 </button>
              </div>

              {/* Embed container or Manual Gallery */}
              <div className="flex-1 p-4 md:p-8 bg-gray-50/50">
                {hasManualItems ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                    {manualItems.map((item: any, idx: number) => (
                      <motion.div 
                        key={idx}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="aspect-square rounded-2xl overflow-hidden bg-white shadow-md border border-gray-100 group relative"
                      >
                        {mediaType === 'videos' ? (
                          item.url ? (
                            <video 
                              src={item.url} 
                              controls 
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                              <span className="text-gray-300">Video Missing</span>
                            </div>
                          )
                        ) : (
                          item.url ? (
                            <img 
                              src={item.url} 
                              alt="" 
                              onClick={() => setSelectedImageIndex(idx)}
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 cursor-zoom-in"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                              <span className="text-gray-300">Image Missing</span>
                            </div>
                          )
                        )}
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="w-full h-[150vh] rounded-2xl overflow-hidden bg-white shadow-inner border border-gray-100">
                    {driveEmbedUrl ? (
                      <iframe 
                        src={driveEmbedUrl} 
                        className="w-full h-full border-none" 
                        allow="autoplay; fullscreen"
                        loading="lazy"
                        title={`Google Drive: ${activeFolder?.name}`}
                      />
                    ) : (
                      <div className="h-full flex flex-col items-center justify-center text-center p-12">
                         <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                           <svg className="w-10 h-10 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.828a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                           </svg>
                         </div>
                         <p className="text-gray-400 font-bold uppercase tracking-widest text-[12px]">No content provided for this project.</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Lightbox Overlay */}
      <AnimatePresence>
        {selectedImageIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedImageIndex(null)}
            className="fixed inset-0 z-[1000] bg-black/95 backdrop-blur-sm flex items-center justify-center p-4 md:p-10 cursor-zoom-out"
          >
            {/* Close Button */}
            <motion.button
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute top-6 right-6 w-12 h-12 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 transition-all z-10"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedImageIndex(null);
              }}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </motion.button>

            {/* Navigation Arrows */}
            {manualItems.length > 1 && (
              <>
                <button
                  onClick={handlePrev}
                  className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 w-12 h-12 md:w-16 md:h-16 rounded-full bg-white/5 text-white flex items-center justify-center hover:bg-white/20 transition-all z-10 group"
                >
                  <svg className="w-6 h-6 md:w-8 md:h-8 transform group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <button
                  onClick={handleNext}
                  className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 w-12 h-12 md:w-16 md:h-16 rounded-full bg-white/5 text-white flex items-center justify-center hover:bg-white/20 transition-all z-10 group"
                >
                  <svg className="w-6 h-6 md:w-8 md:h-8 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </>
            )}

            {manualItems[selectedImageIndex]?.url ? (
              <motion.img
                key={selectedImageIndex}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                src={manualItems[selectedImageIndex]?.url}
                alt="Full view"
                className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
                onClick={(e) => e.stopPropagation()}
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="text-white font-bold">Image Missing</div>
            )}

            {/* Counter */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-white/10 text-white text-[12px] font-black tracking-widest uppercase">
              {selectedImageIndex + 1} / {manualItems.length}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PortfolioPage;
