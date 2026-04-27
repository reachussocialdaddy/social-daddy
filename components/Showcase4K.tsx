import React, { useRef, useState } from 'react';

interface ShowcaseProps {
  content?: any;
}

const Showcase4K: React.FC<ShowcaseProps> = ({ content }) => {
  const title = content?.title;
  const desc = content?.desc;
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const [playingIndex, setPlayingIndex] = useState<number | null>(null);

  const rawItems = content?.items;
  const items = Array.isArray(rawItems) ? rawItems : [];

  if (items.length === 0 && !title) return null;

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!scrollRef.current) return;
    const startPos = e.pageX - scrollRef.current.offsetLeft;
    setStartX(startPos);
    setScrollLeft(scrollRef.current.scrollLeft);
    setIsDragging(false);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!scrollRef.current) return;
    const x = e.pageX - scrollRef.current.offsetLeft;
    const walk = (x - startX) * 2;
    if (Math.abs(x - startX) > 5) {
      setIsDragging(true);
      scrollRef.current.scrollLeft = scrollLeft - walk;
    }
  };

  const togglePlay = (index: number) => {
    if (isDragging) return;
    const video = videoRefs.current[index];
    if (!video) return;

    if (playingIndex === index) {
      video.pause();
      setPlayingIndex(null);
    } else {
      if (playingIndex !== null) {
        const oldVideo = videoRefs.current[playingIndex];
        if (oldVideo) oldVideo.pause();
      }
      video.muted = false;
      video.play();
      setPlayingIndex(index);
    }
  };

  return (
    <section className="py-16 md:py-24 bg-white">
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="bg-[#050709] rounded-[2.5rem] md:rounded-[4rem] py-16 md:py-24 overflow-hidden shadow-2xl relative">
          <div className="text-center mb-12 md:mb-16 px-6 relative z-10">
            <h2 className="text-white text-[24px] sm:text-[28px] md:text-[32px] font-bold capitalize tracking-tighter mb-4">{title}</h2>
            <p className="text-gray-500 text-[16px] font-medium normal-case tracking-tight max-w-lg mx-auto leading-[1.6]">{desc}</p>
          </div>

          <div 
            ref={scrollRef}
            onMouseDown={handleMouseDown}
            onMouseUp={() => setTimeout(() => setIsDragging(false), 50)}
            onMouseMove={handleMouseMove}
            className={`flex gap-6 md:gap-8 overflow-x-auto pb-10 md:pb-12 px-8 md:px-12 scrollbar-hide snap-x snap-mandatory cursor-grab ${isDragging ? 'cursor-grabbing select-none' : ''}`}
          >
            {items.map((item: any, i: number) => {
              const url = item?.url || "";
              const isVideo = item?.type === 'video' || url.endsWith('.mp4');
              return (
                <div 
                  key={i} 
                  onClick={() => isVideo && togglePlay(i)}
                  className="flex-shrink-0 w-[260px] sm:w-[300px] md:w-[400px] snap-center relative group overflow-hidden rounded-[2rem] md:rounded-[2.5rem] aspect-[4/5] bg-gray-900 shadow-2xl transition-transform hover:scale-[1.02]"
                >
                  {isVideo ? (
                    url ? (
                      <video 
                        ref={(el) => { videoRefs.current[i] = el; }}
                        src={url}
                        className={`w-full h-full object-cover grayscale transition-all duration-700 ${playingIndex === i ? 'grayscale-0 opacity-100' : 'opacity-80 group-hover:grayscale-0'}`}
                        muted={playingIndex !== i}
                        loop
                        playsInline
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-900 flex items-center justify-center">
                        <span className="text-gray-700">Video Missing</span>
                      </div>
                    )
                  ) : (
                    url ? (
                      <img src={url} className="w-full h-full object-cover grayscale opacity-80 group-hover:grayscale-0 transition-all duration-700" alt="Showcase" />
                    ) : (
                      <div className="w-full h-full bg-gray-900 flex items-center justify-center">
                        <span className="text-gray-700">Image Missing</span>
                      </div>
                    )
                  )}
                  <div className={`absolute inset-0 flex items-center justify-center pointer-events-none transition-opacity duration-300 ${playingIndex === i ? 'opacity-0' : 'opacity-100'}`}>
                    <div className="w-16 h-16 bg-[#00C2CB] rounded-full flex items-center justify-center shadow-2xl">
                       <svg className="w-6 h-6 text-white translate-x-0.5" fill="currentColor" viewBox="0 0 20 20"><path d="M6.3 2.841A1.5 1.5 0 004 4.11v11.78a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.841z"></path></svg>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Showcase4K;