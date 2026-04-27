import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = (typeof process !== 'undefined' && process.env?.VITE_SUPABASE_URL) 
  || (import.meta as any).env?.VITE_SUPABASE_URL
  || 'https://tavdigvwmyduolnlghvs.supabase.co';

const SUPABASE_ANON_KEY = (typeof process !== 'undefined' && process.env?.VITE_SUPABASE_ANON_KEY) 
  || (import.meta as any).env?.VITE_SUPABASE_ANON_KEY
  || 'sb_publishable_6nuJXDchnmQKmPMXQoKhOg_MszwgzvL';

if (!SUPABASE_URL || SUPABASE_URL === '') {
  console.error('Supabase URL is missing. Please set VITE_SUPABASE_URL.');
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY || '');

export const fetchSiteContent = async () => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout

  try {
    const { data, error } = await supabase
      .from('site_sections')
      .select('*')
      .abortSignal(controller.signal);
    
    clearTimeout(timeoutId);
    
    if (error) {
      console.warn('Supabase fetch error:', error.message);
      return {};
    }
    
    if (!data || data.length === 0) return {};
    
    return data.reduce((acc: any, item: any) => {
      acc[item.id] = item.data;
      return acc;
    }, {});
  } catch (err: any) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      console.error('Supabase fetch timed out after 5s');
    } else {
      console.error('Supabase connectivity error:', err);
    }
    return {}; 
  }
};

export const updateSiteSection = async (id: string, data: any) => {
  const { error } = await supabase
    .from('site_sections')
    .upsert({ id, data, updated_at: new Date().toISOString() }, { onConflict: 'id' });
  
  if (error) {
    console.error(`Error updating section ${id}:`, error);
    throw error;
  }
};