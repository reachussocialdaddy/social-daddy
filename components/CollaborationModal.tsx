import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase.ts';

interface CollaborationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CollaborationModal: React.FC<CollaborationModalProps> = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    brandName: '',
    instagramId: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setFormData({ name: '', email: '', phone: '', brandName: '', instagramId: '' });
      setIsSuccess(false);
      setIsSubmitting(false);
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // 1. Save to Supabase (using leads table)
      const { error } = await supabase
        .from('leads')
        .insert([{
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          service_interest: `Collaboration: ${formData.brandName}`,
          notes: `Instagram ID: ${formData.instagramId}`,
          source: 'collaboration_form'
        }]);

      if (error) {
        console.error('Supabase insert error:', error);
        throw new Error(error.message);
      }

      setIsSuccess(true);

      // 2. Send Email via Supabase Edge Function to both addresses (Optional - won't block success)
      try {
        const emailRecipients = ['reachus@socialdaddy.io', 'pratishrupawate369@gmail.com'];
        for (const recipient of emailRecipients) {
          await supabase.functions.invoke('resend-email', {
            body: {
              to: recipient,
              subject: `New Collaboration Request: ${formData.brandName}`,
              text: `
                Collaboration Form Details:
                Name: ${formData.name}
                Email: ${formData.email}
                Phone: ${formData.phone}
                Brand Name: ${formData.brandName}
                Instagram ID: ${formData.instagramId}
              `
            }
          });
        }
      } catch (emailErr) {
        console.warn('Email notification failed, but lead was saved:', emailErr);
      }
    } catch (err: any) {
      console.error('Error submitting collaboration form:', err);
      alert(`Submission Error: ${err.message || 'Something went wrong. Please try again.'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div 
        className="bg-white w-full max-w-[500px] rounded-[2rem] overflow-hidden shadow-2xl relative animate-in zoom-in duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 w-10 h-10 rounded-full bg-gray-50 hover:bg-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-900 transition-all z-10"
        >
          <i className="fa-solid fa-xmark text-lg"></i>
        </button>

        <div className="p-8 md:p-10">
          {isSuccess ? (
            <div className="text-center py-10">
              <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center text-green-500 text-3xl mx-auto mb-6">
                <i className="fa-solid fa-check"></i>
              </div>
              <h3 className="text-2xl font-black text-[#050709] mb-4">Request Sent!</h3>
              <p className="text-gray-500 font-semibold mb-8">We've received your collaboration request and will get back to you shortly.</p>
              <button 
                onClick={onClose}
                className="w-full bg-[#050709] text-white font-black py-4 rounded-xl uppercase tracking-widest text-[12px] hover:bg-[#00C2CB] transition-all"
              >
                CLOSE
              </button>
            </div>
          ) : (
            <>
              <div className="mb-8">
                <h2 className="text-[28px] font-black text-[#050709] tracking-tighter leading-tight mb-2">LET'S COLLABORATE</h2>
                <p className="text-gray-500 font-semibold text-sm">Fill out the form below to start our partnership.</p>
              </div>

              <form className="space-y-6" onSubmit={handleSubmit}>
                <div>
                  <label className="block text-[10px] font-black text-[#00C2CB] uppercase tracking-widest mb-2">Your Name</label>
                  <input 
                    type="text" 
                    required 
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full bg-[#F8FAFB] border-none px-6 py-4 rounded-xl text-black font-semibold outline-none focus:ring-2 focus:ring-[#00C2CB]/20 transition-all"
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-[#00C2CB] uppercase tracking-widest mb-2">Email Address</label>
                  <input 
                    type="email" 
                    required 
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="w-full bg-[#F8FAFB] border-none px-6 py-4 rounded-xl text-black font-semibold outline-none focus:ring-2 focus:ring-[#00C2CB]/20 transition-all"
                    placeholder="john@example.com"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-[#00C2CB] uppercase tracking-widest mb-2">Phone Number</label>
                  <input 
                    type="tel" 
                    required 
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    className="w-full bg-[#F8FAFB] border-none px-6 py-4 rounded-xl text-black font-semibold outline-none focus:ring-2 focus:ring-[#00C2CB]/20 transition-all"
                    placeholder="+1 (555) 000-0000"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-[#00C2CB] uppercase tracking-widest mb-2">Brand Name</label>
                  <input 
                    type="text" 
                    required 
                    value={formData.brandName}
                    onChange={(e) => setFormData({...formData, brandName: e.target.value})}
                    className="w-full bg-[#F8FAFB] border-none px-6 py-4 rounded-xl text-black font-semibold outline-none focus:ring-2 focus:ring-[#00C2CB]/20 transition-all"
                    placeholder="Your Brand Co."
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-[#00C2CB] uppercase tracking-widest mb-2">Instagram ID</label>
                  <input 
                    type="text" 
                    required 
                    value={formData.instagramId}
                    onChange={(e) => setFormData({...formData, instagramId: e.target.value})}
                    className="w-full bg-[#F8FAFB] border-none px-6 py-4 rounded-xl text-black font-semibold outline-none focus:ring-2 focus:ring-[#00C2CB]/20 transition-all"
                    placeholder="@yourbrand"
                  />
                </div>

                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="w-full bg-[#050709] text-white font-black py-5 rounded-xl uppercase tracking-widest text-[12px] hover:bg-[#00C2CB] transition-all shadow-lg active:scale-95 disabled:opacity-50 mt-4"
                >
                  {isSubmitting ? 'SENDING...' : 'SUBMIT REQUEST'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CollaborationModal;
