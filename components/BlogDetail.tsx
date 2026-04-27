import React from 'react';

interface BlogDetailProps {
  post: {
    title: string;
    image: string;
    content?: string;
    description?: string;
  };
  onBack: () => void;
}

const BlogDetail: React.FC<BlogDetailProps> = ({ post, onBack }) => {
  if (!post) return null;

  return (
    <div className="bg-white min-h-screen pt-40 pb-24">
      <style dangerouslySetInnerHTML={{ __html: `
        .blog-rich-content {
          font-size: 16px !important;
          line-height: 1.8 !important;
          font-weight: 500 !important;
          color: #374151 !important;
        }
        @media (min-width: 768px) {
          .blog-rich-content { font-size: 18px !important; }
        }
        .blog-rich-content h2, .blog-rich-content h3 {
          color: #050709 !important;
          font-weight: 800 !important;
          margin-top: 3rem !important;
          margin-bottom: 1.5rem !important;
        }
        .blog-rich-content p { margin-bottom: 1.5rem !important; }
        .blog-rich-content img {
          border-radius: 2.5rem;
          margin: 3rem 0;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.1);
        }
        .blog-rich-content ul { list-style: disc; padding-left: 1.5rem; margin: 1.5rem 0; }
      ` }} />

      <div className="container mx-auto px-6 max-w-4xl">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-[#00C2CB] font-bold text-[14px] uppercase tracking-widest mb-12 hover:gap-4 transition-all"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
          </svg>
          BACK TO BLOGS
        </button>

        <header className="mb-12 md:mb-16">
          <h1 className="text-[28px] sm:text-[32px] md:text-[52px] font-black capitalize tracking-tighter leading-[1.1] text-[#050709] mb-6 md:mb-8">
            {post.title}
          </h1>
          <div className="flex items-center gap-4 mb-12">
            <div className="h-1 w-12 bg-[#00C2CB] rounded-full"></div>
            <p className="text-[#00C2CB] font-bold text-[14px] uppercase tracking-[0.3em]">INSIGHTS & IDEAS</p>
          </div>

          <div className="w-full aspect-video rounded-[2rem] md:rounded-[3rem] overflow-hidden shadow-2xl border-4 md:border-8 border-gray-50">
            {post.image ? (
              <img src={post.image} alt={post.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                <span className="text-gray-300">Image Missing</span>
              </div>
            )}
          </div>
        </header>

        <div className="blog-rich-content">
          {post.content ? (
            <div dangerouslySetInnerHTML={{ __html: post.content }} />
          ) : (
            <div className="space-y-6">
              <p className="text-xl font-bold text-gray-900 leading-relaxed italic">{post.description}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BlogDetail;