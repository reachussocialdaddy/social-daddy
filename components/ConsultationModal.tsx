import React, { useState, useRef, useEffect } from 'react';
import { supabase } from '../lib/supabase.ts';

interface Country {
  name: string;
  code: string;
  iso: string;
}

const countries: Country[] = [
  { name: "India", code: "+91", iso: "in" },
  { name: "Canada", code: "+1", iso: "ca" },
  { name: "United States", code: "+1", iso: "us" },
  { name: "United Kingdom", code: "+44", iso: "gb" },
  { name: "Australia", code: "+61", iso: "au" },
  { name: "Germany", code: "+49", iso: "de" },
  { name: "France", code: "+33", iso: "fr" },
  { name: "United Arab Emirates", code: "+971", iso: "ae" },
  { name: "Singapore", code: "+65", iso: "sg" },
  { name: "Japan", code: "+81", iso: "jp" },
  { name: "China", code: "+86", iso: "cn" },
  { name: "Brazil", code: "+55", iso: "br" },
  { name: "Mexico", code: "+52", iso: "mx" },
  { name: "South Africa", code: "+27", iso: "za" },
  { name: "Italy", code: "+39", iso: "it" },
  { name: "Spain", code: "+34", iso: "es" },
  { name: "Netherlands", code: "+31", iso: "nl" },
  { name: "Turkey", code: "+90", iso: "tr" },
  { name: "Saudi Arabia", code: "+966", iso: "sa" },
  { name: "Russia", code: "+7", iso: "ru" }
];

interface ConsultationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ConsultationModal: React.FC<ConsultationModalProps> = ({ isOpen, onClose }) => {
  const [step, setStep] = useState<'datetime' | 'details'>('datetime');
  const [selectedCountry, setSelectedCountry] = useState<Country>(countries[0]);
  const [showCountryList, setShowCountryList] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date(2026, 1, 1)); // Start at Feb 2026 as requested
  const [selectedDay, setSelectedDay] = useState<number>(27);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    notes: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const countryListRef = useRef<HTMLDivElement>(null);

  // Close country list when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (countryListRef.current && !countryListRef.current.contains(event.target as Node)) {
        setShowCountryList(false);
      }
    };
    if (showCountryList) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showCountryList]);

  // Reset modal state on close/open
  useEffect(() => {
    if (!isOpen) {
      setStep('datetime');
      setSelectedTime(null);
      setShowCountryList(false);
      setFormData({ name: '', email: '', phone: '', notes: '' });
      setIsSuccess(false);
      setIsSubmitting(false);
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const { error } = await supabase
        .from('leads')
        .insert([{
          name: formData.name,
          email: formData.email,
          phone: `${selectedCountry.code}${formData.phone}`,
          preferred_date: new Date(year, month, selectedDay).toLocaleDateString('default', { month: 'short', day: 'numeric', year: 'numeric' }),
          preferred_time: selectedTime,
          notes: formData.notes,
          source: 'website'
        }]);

      if (error) throw error;

      setIsSuccess(true);

      // 2. Send Email via Supabase Edge Function (Optional)
      try {
        const recipients = ['reachus@socialdaddy.io', 'pratishrupawate369@gmail.com'];
        for (const recipient of recipients) {
          await supabase.functions.invoke('resend-email', {
            body: {
              to: recipient,
              subject: `New Consultation Booking: ${formData.name}`,
              text: `
                Name: ${formData.name}
                Email: ${formData.email}
                Phone: ${selectedCountry.code}${formData.phone}
                Date: ${new Date(year, month, selectedDay).toLocaleDateString('default', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}
                Time: ${selectedTime} - ${endTime}
                Notes: ${formData.notes}
              `
            }
          });
        }
      } catch (emailErr) {
        console.warn('Consultation email failed, but lead was saved:', emailErr);
      }
    } catch (err) {
      console.error('Error submitting lead:', err);
      alert('Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startDay = new Date(year, month, 1).getDay(); // 0 is Sunday, 1 is Monday...
  // Adjust startDay for MON-SUN grid (where MON is 0)
  const adjustedStartDay = startDay === 0 ? 6 : startDay - 1;

  const monthName = currentDate.toLocaleString('default', { month: 'long' });
  
  const selectableDays = [11, 12, 13, 16, 17, 18, 19, 20, 23, 24, 25, 26, 27];
  const timeSlots = [
    '10:00am', '10:30am', '11:00am', '11:30am', 
    '12:00pm', '12:30pm', '1:00pm', '1:30pm', '2:00pm'
  ];

  const handleBack = () => {
    if (step === 'details') {
      setStep('datetime');
    } else {
      onClose();
    }
  };

  const handleNext = () => {
    if (selectedTime) {
      setStep('details');
    }
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const currentIdx = selectedTime ? timeSlots.indexOf(selectedTime) : -1;
  const endTime = currentIdx !== -1 && currentIdx < timeSlots.length - 1 
    ? timeSlots[currentIdx + 1] 
    : '1:00pm';

  return (
    <div className="fixed inset-0 z-[250] flex items-center justify-center p-2 md:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div 
        className="bg-white w-full max-w-[1100px] h-full max-h-[95vh] md:max-h-[850px] rounded-[1.5rem] md:rounded-[2rem] overflow-hidden flex flex-col md:flex-row shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Global Close Button (X Symbol) - Always accessible */}
        <button 
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 md:top-6 md:right-6 w-10 h-10 md:w-12 md:h-12 rounded-full bg-gray-50 hover:bg-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-900 transition-all z-[260] shadow-sm border border-gray-100"
          aria-label="Close modal"
        >
          <i className="fa-solid fa-xmark text-lg md:text-xl"></i>
        </button>

        {/* Left Side: Branding & Selected Info */}
        <div className="w-full md:w-[380px] border-r border-gray-100 overflow-y-auto p-6 md:p-10 scrollbar-hide bg-white shrink-0">
          <button 
            type="button"
            onClick={handleBack}
            className="w-8 h-8 sm:w-10 sm:h-10 rounded-full border border-gray-100 flex items-center justify-center text-blue-600 hover:bg-gray-50 transition-all mb-6 sm:mb-10"
          >
            <i className="fa-solid fa-arrow-left text-xs sm:text-base"></i>
          </button>

          <div className="mb-6 sm:mb-8">
            <div className="text-[#00C2CB] mb-6 sm:mb-8">
              <svg width="36" height="36" className="sm:w-[45px] sm:h-[45px]" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="15" y="15" width="70" height="70" rx="12" stroke="currentColor" strokeWidth="6"/>
                <text x="28" y="68" fill="currentColor" style={{ font: 'bold 36px Arial', letterSpacing: '-2px' }}>SD</text>
              </svg>
            </div>
            
            <p className="text-gray-500 text-[12px] sm:text-[14px] font-bold mb-2 uppercase tracking-tight">Social Daddy In Person Booking</p>
            <h2 className="text-[22px] sm:text-[26px] md:text-[32px] font-black text-[#050709] tracking-tighter leading-tight mb-6 sm:mb-8">Marketing Consultation</h2>

            <div className="space-y-3 sm:space-y-4 mb-8 sm:mb-10 text-gray-600 font-semibold">
              <div className="flex items-center gap-3">
                <i className="fa-regular fa-clock w-4 sm:w-5 text-gray-400"></i>
                <span className="text-[13px] sm:text-[15px]">30 min</span>
              </div>
              <div className="flex items-start gap-3">
                <i className="fa-solid fa-video w-4 sm:w-5 mt-1 text-gray-400"></i>
                <span className="text-[13px] sm:text-[15px]">Web conferencing details provided upon confirmation.</span>
              </div>
              <div className="flex items-center gap-3">
                <i className="fa-regular fa-calendar w-4 sm:w-5 text-gray-400"></i>
                <span className="text-[13px] sm:text-[15px]">
                  {selectedTime ? `${selectedTime} - ${endTime}` : 'Select a time'}, {new Date(year, month, selectedDay).toLocaleDateString('default', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <i className="fa-solid fa-earth-americas w-4 sm:w-5 text-gray-400"></i>
                <span className="text-[13px] sm:text-[15px]">Eastern Time - US & Canada</span>
              </div>
            </div>

            <p className="text-gray-500 text-[12px] sm:text-[13px] leading-relaxed mb-6 italic">
              At Social Daddy, we take your brand's growth to the next level. Let's design your success story together.
            </p>
          </div>
          
          <button type="button" className="text-blue-600 text-[11px] sm:text-[12px] font-bold hover:underline">Cookie settings</button>
        </div>

        {/* Right Side Content Area */}
        <div className="flex-1 overflow-y-auto p-6 md:p-10 scrollbar-hide bg-white">
          {isSuccess ? (
            <div className="h-full flex flex-col items-center justify-center text-center animate-in zoom-in duration-500">
              <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center text-green-500 text-4xl mb-8">
                <i className="fa-solid fa-check"></i>
              </div>
              <h3 className="text-3xl font-black text-[#050709] mb-4">You're all set!</h3>
              <p className="text-gray-500 font-semibold max-w-md">
                A confirmation email has been sent to <span className="text-[#050709]">{formData.email}</span>. 
                A Social Daddy expert will reach out shortly to prepare for our meeting.
              </p>
              <button 
                onClick={onClose}
                className="mt-10 bg-[#050709] text-white font-black px-10 py-4 rounded-full uppercase text-xs tracking-widest hover:bg-[#00C2CB] transition-all"
              >
                Close Window
              </button>
            </div>
          ) : step === 'datetime' ? (
            <div className="animate-in fade-in duration-500">
              <h3 className="text-[18px] sm:text-[20px] font-bold text-[#050709] mb-6 sm:mb-10">Select a Date & Time</h3>
              
              <div className="flex flex-col lg:flex-row gap-8 lg:gap-10">
                <div className="flex-1 max-w-[450px]">
                  <div className="flex items-center justify-center gap-6 sm:gap-10 mb-6 sm:mb-8">
                    <button 
                      type="button" 
                      onClick={handlePrevMonth}
                      className="text-gray-400 hover:text-black transition-colors"
                    >
                      <i className="fa-solid fa-chevron-left text-sm"></i>
                    </button>
                    <span className="text-[16px] sm:text-[18px] font-bold text-[#1a2b3c] min-w-[140px] text-center">{monthName} {year}</span>
                    <button 
                      type="button" 
                      onClick={handleNextMonth}
                      className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center hover:bg-blue-100 transition-all"
                    >
                      <i className="fa-solid fa-chevron-right text-sm"></i>
                    </button>
                  </div>

                  <div className="grid grid-cols-7 mb-2 sm:mb-4">
                    {['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map(d => (
                      <div key={d} className="text-[10px] sm:text-[11px] font-bold text-gray-400 text-center py-2">{d}</div>
                    ))}
                  </div>

                  <div className="grid grid-cols-7 gap-y-1 sm:gap-y-2">
                    {Array.from({ length: adjustedStartDay }).map((_, i) => <div key={`empty-${i}`} />)}
                    {Array.from({ length: daysInMonth }).map((_, i) => {
                      const dayNum = i + 1;
                      const isSelectable = selectableDays.includes(dayNum);
                      const isSelected = selectedDay === dayNum;
                      
                      return (
                        <div key={dayNum} className="flex justify-center items-center py-1 sm:py-2">
                          <button 
                            type="button"
                            onClick={() => isSelectable && setSelectedDay(dayNum)}
                            className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full text-[13px] sm:text-[15px] font-bold transition-all relative flex flex-col items-center justify-center
                              ${isSelectable ? 'text-blue-600' : 'text-gray-300 cursor-default'}
                              ${isSelected ? 'bg-blue-600 text-white shadow-lg' : isSelectable ? 'bg-blue-50/50 hover:bg-blue-100' : ''}
                            `}
                          >
                            {dayNum}
                            {isSelectable && !isSelected && <span className="absolute bottom-1.5 sm:bottom-2 w-1 h-1 bg-blue-600 rounded-full"></span>}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex-1 animate-in fade-in slide-in-from-right-4 duration-500">
                  <h4 className="text-[14px] sm:text-[15px] text-gray-600 font-medium mb-4 sm:mb-6">
                    {new Date(year, month, selectedDay).toLocaleDateString('default', { weekday: 'long', month: 'short', day: 'numeric' })}
                  </h4>
                  <div className="space-y-3 overflow-y-auto max-h-[350px] sm:max-h-[450px] scrollbar-hide pr-2">
                    {timeSlots.map(time => (
                      <div key={time} className="flex gap-2">
                        <button 
                          type="button"
                          onClick={() => setSelectedTime(time)}
                          className={`flex-1 py-3 sm:py-4 px-3 sm:px-4 rounded-xl border-2 font-bold transition-all text-[14px] sm:text-[15px]
                            ${selectedTime === time ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-blue-100 text-blue-600 hover:border-blue-600'}
                          `}
                        >
                          {time}
                        </button>
                        {selectedTime === time && (
                          <button 
                            type="button"
                            onClick={handleNext}
                            className="bg-blue-600 text-white px-6 sm:px-8 rounded-xl font-bold text-[13px] sm:text-[14px] hover:bg-blue-700 transition-all animate-in slide-in-from-left-4"
                          >
                            Next
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="animate-in slide-in-from-right-10 duration-500 max-w-2xl">
              <h3 className="text-[20px] font-bold text-[#050709] mb-8">Enter Details</h3>
              <form className="space-y-6" onSubmit={handleSubmit}>
                <div>
                  <label className="block text-[14px] font-bold text-[#050709] mb-2">Name *</label>
                  <input 
                    type="text" 
                    required 
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full border border-gray-200 px-4 py-3.5 rounded-xl outline-none focus:border-blue-600 transition-colors font-medium text-[15px]" 
                  />
                </div>
                <div>
                  <label className="block text-[14px] font-bold text-[#050709] mb-2">Email *</label>
                  <input 
                    type="email" 
                    required 
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="w-full border border-gray-200 px-4 py-3.5 rounded-xl outline-none focus:border-blue-600 transition-colors font-medium text-[15px]" 
                  />
                </div>
                <button type="button" className="px-6 py-2.5 rounded-full border border-blue-600 text-blue-600 text-[13px] font-bold hover:bg-blue-50 transition-colors">Add Guests</button>
                <div>
                  <label className="block text-[14px] font-bold text-[#050709] mb-2">Please share anything that will help prepare for our meeting.</label>
                  <textarea 
                    rows={4} 
                    value={formData.notes}
                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                    className="w-full border border-gray-200 px-4 py-3.5 rounded-xl outline-none focus:border-blue-600 transition-colors font-medium resize-none text-[15px]"
                  ></textarea>
                </div>
                <div className="relative">
                  <label className="block text-[14px] font-bold text-[#050709] mb-2">Send text messages to</label>
                  <div className="flex border border-gray-200 rounded-xl overflow-hidden focus-within:border-blue-600 bg-white">
                    <div className="px-4 flex items-center gap-2 cursor-pointer border-r border-gray-100" onClick={() => setShowCountryList(!showCountryList)}>
                      <img src={`https://flagcdn.com/${selectedCountry.iso}.svg`} className="w-5 h-3.5 object-cover" alt="" />
                      <i className="fa-solid fa-chevron-down text-[10px] text-gray-400"></i>
                    </div>
                    <input 
                      type="tel" 
                      placeholder="Phone number" 
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      className="w-full px-4 py-3.5 outline-none bg-transparent font-medium text-[15px]" 
                    />
                  </div>
                  {showCountryList && (
                    <div ref={countryListRef} className="absolute bottom-full left-0 mb-2 w-64 max-h-48 bg-white border border-gray-100 rounded-xl shadow-2xl overflow-y-auto z-[270]">
                      {countries.map(c => (
                        <div key={c.iso} onClick={() => { setSelectedCountry(c); setShowCountryList(false); }} className="px-4 py-3 hover:bg-blue-50 cursor-pointer text-[13px] font-bold flex items-center gap-3">
                          <img src={`https://flagcdn.com/${c.iso}.svg`} className="w-5 h-3.5" alt="" />
                          {c.name} ({c.code})
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="pt-4">
                  <p className="text-[13px] text-gray-500 leading-relaxed mb-6">
                    By proceeding, you confirm that you have read and agree to <br />
                    <button type="button" className="text-blue-600 font-bold hover:underline">Social Daddy's Terms of Use</button> and <button type="button" className="text-blue-600 font-bold hover:underline">Privacy Notice</button>.
                  </p>
                  <button 
                    type="submit" 
                    disabled={isSubmitting}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-10 py-4 rounded-full shadow-lg transition-all active:scale-95 text-[15px] disabled:opacity-50"
                  >
                    {isSubmitting ? 'Scheduling...' : 'Schedule Event'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ConsultationModal;