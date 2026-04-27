import React from 'react';
import { supabase } from '../lib/supabase.ts';

interface ContactPageProps {
  content?: any;
}

const ContactPage: React.FC<ContactPageProps> = ({ content }) => {
  const address = content?.address || "10 LIGHTBEAM TERRACE UNIT 14, BRAMPTON, ON L6Y 6H9";
  const email = content?.email || "reachus@socialdaddy.io";

  const [formData, setFormData] = React.useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isSuccess, setIsSuccess] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // 1. Save to Supabase
      const { error } = await supabase
        .from('leads')
        .insert([{
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          notes: formData.message,
          source: 'contact_page'
        }]);

      if (error) throw error;

      setIsSuccess(true);
      setFormData({ name: '', email: '', phone: '', message: '' });

      // 2. Send Email via Supabase Edge Function (Optional)
      try {
        const recipients = ['reachus@socialdaddy.io', 'pratishrupawate369@gmail.com'];
        for (const recipient of recipients) {
          await supabase.functions.invoke('resend-email', {
            body: {
              to: recipient,
              subject: `New Contact Form Submission from ${formData.name}`,
              text: `
                Name: ${formData.name}
                Email: ${formData.email}
                Phone: ${formData.phone}
                Message: ${formData.message}
              `
            }
          });
        }
      } catch (emailErr) {
        console.warn('Contact form email failed, but lead was saved:', emailErr);
      }
    } catch (err) {
      console.error('Error submitting contact form:', err);
      alert('Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-[#050709] min-h-screen pt-40 pb-24 text-white">
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-16">
          {/* Contact Details */}
          <div className="w-full lg:w-1/2">
            <h1 className="text-[48px] sm:text-[60px] md:text-[80px] font-black uppercase tracking-tighter leading-[0.9] mb-12">
              CONTACT <br />
              <span className="text-[#00C2CB]">US</span>
            </h1>
            <div className="space-y-8">
              <div>
                <p className="text-gray-400 text-[14px] font-bold uppercase tracking-widest mb-2">Office Address</p>
                <p className="text-[18px] font-bold max-w-xs">{address}</p>
              </div>
              <div>
                <p className="text-gray-400 text-[14px] font-bold uppercase tracking-widest mb-2">Email Address</p>
                <a href={`mailto:${email}`} className="text-[18px] font-bold hover:text-[#00C2CB] transition-colors">{email}</a>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="w-full lg:w-1/2">
            <div className="bg-white rounded-[3rem] p-10 md:p-14 shadow-2xl">
              {isSuccess ? (
                <div className="text-center py-10 animate-in zoom-in duration-500">
                  <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center text-green-500 text-3xl mx-auto mb-6">
                    <i className="fa-solid fa-check"></i>
                  </div>
                  <h3 className="text-2xl font-black text-[#050709] mb-4">Message Sent!</h3>
                  <p className="text-gray-500 font-semibold">We've received your message and will get back to you shortly.</p>
                  <button 
                    onClick={() => setIsSuccess(false)}
                    className="mt-8 text-[#00C2CB] font-bold hover:underline"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form className="space-y-8" onSubmit={handleSubmit}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                      <label className="block text-[12px] md:text-[10px] font-black text-[#00C2CB] uppercase tracking-widest mb-3">Name</label>
                      <input 
                        type="text" 
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        className="w-full bg-[#F8FAFB] border-none px-6 py-4 rounded-xl text-black font-semibold outline-none focus:ring-2 focus:ring-[#00C2CB]/20 transition-all" 
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] md:text-[10px] font-black text-[#00C2CB] uppercase tracking-widest mb-3">Email</label>
                      <input 
                        type="email" 
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        className="w-full bg-[#F8FAFB] border-none px-6 py-4 rounded-xl text-black font-semibold outline-none focus:ring-2 focus:ring-[#00C2CB]/20 transition-all" 
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[12px] md:text-[10px] font-black text-[#00C2CB] uppercase tracking-widest mb-3">Mobile Number</label>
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
                    <label className="block text-[12px] md:text-[10px] font-black text-[#00C2CB] uppercase tracking-widest mb-3">Message</label>
                    <textarea 
                      rows={5} 
                      required
                      value={formData.message}
                      onChange={(e) => setFormData({...formData, message: e.target.value})}
                      className="w-full bg-[#F8FAFB] border-none px-6 py-4 rounded-xl text-black font-semibold outline-none focus:ring-2 focus:ring-[#00C2CB]/20 transition-all resize-none"
                    ></textarea>
                  </div>
                  <button 
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-[#050709] text-white font-black py-5 rounded-xl uppercase tracking-widest text-[12px] hover:bg-[#00C2CB] transition-all shadow-lg active:scale-95 disabled:opacity-50"
                  >
                    {isSubmitting ? 'SENDING...' : 'SEND MESSAGE'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;