import React from 'react';

interface BlogProps {
  content?: any;
  onSelectBlog?: (id: string) => void;
}

const BlogGrid: React.FC<BlogProps> = ({ content, onSelectBlog }) => {
  const mainTitle = String(content?.mainTitle || "");
  const subTitle = String(content?.subTitle || "");
  const posts = Array.isArray(content?.items) ? content.items : [];

  if (posts.length === 0 && !mainTitle) return null;

  return (
    <section className="py-24 bg-white">
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="bg-[#050709] rounded-[2.5rem] md:rounded-[4rem] p-8 sm:p-10 md:p-20 overflow-hidden relative shadow-2xl">
          <div className="text-center mb-12 md:mb-16 relative z-10">
            <h2 
              className="text-white text-[24px] sm:text-[28px] md:text-[32px] font-bold capitalize tracking-tighter leading-[1.1] mb-4"
              dangerouslySetInnerHTML={{ __html: mainTitle }}
            />
            <p className="text-gray-500 text-[16px] font-medium normal-case tracking-tight">
              {subTitle}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
            {posts.map((post: any, idx: number) => (
              <div 
                key={post.id || idx} 
                onClick={() => onSelectBlog?.(post.id || idx.toString())}
                className="bg-white rounded-[2rem] overflow-hidden flex flex-col group h-full transition-all duration-500 hover-lift cursor-pointer"
              >
                <div className="aspect-[16/11] overflow-hidden bg-gray-200">
                  {(post.image || post.img) ? (
                    <img 
                      src={post.image || post.img} 
                      alt={String(post.title || 'Blog Post')} 
                      className="w-full h-full object-cover grayscale opacity-90 group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700" 
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-100">
                      <span className="text-gray-300">Image Missing</span>
                    </div>
                  )}
                </div>
                <div className="p-6 sm:p-8 flex flex-col flex-grow">
                  <h3 className="text-[18px] sm:text-[20px] font-bold normal-case tracking-tight text-[#050709] leading-tight mb-6 md:mb-8 flex-grow">
                    {String(post.title || '')}
                  </h3>
                  <button className="text-[#00C2CB] font-bold text-[14px] uppercase tracking-widest text-left border-t border-gray-100 pt-6 group-hover:text-black transition-colors">
                    READ ARTICLE
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default BlogGrid;