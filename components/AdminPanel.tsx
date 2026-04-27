import React, { useState, useRef, useEffect } from 'react';
import { updateSiteSection } from '../lib/supabase.ts';
import { uploadToCloudinary } from '../lib/cloudinary.ts';

interface AdminPanelProps {
  content: any;
  onRefresh: () => void;
  onClose: () => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ content, onRefresh, onClose }) => {
  const [activeTab, setActiveTab] = useState('navbar');
  const [localContent, setLocalContent] = useState(content || {});
  const [loading, setLoading] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const currentUploadTarget = useRef<{ 
    section: string; 
    field: string; 
    itemKey?: string;
    index?: number; 
    subIndex?: number; 
    subSubIndex?: number; 
    isHtmlInsert?: boolean;
    cursorPos?: number;
    isMulti?: boolean;
  } | null>(null);

  const tabs = ['navbar', 'hero', 'whatwedo', 'clientlogos', 'stats', 'casestudies', 'showcase', 'services', 'services_list', 'about', 'portfolio', 'portfolio_teaser', 'blog', 'contact', 'privacy', 'terms', 'footer', 'metadata'];

  useEffect(() => {
    if (content && typeof content === 'object') {
      setLocalContent((prev: any) => ({ ...prev, ...content }));
    }
  }, [content]);

  const handleSave = async (sectionId: string) => {
    setLoading(true);
    try {
      const sectionData = localContent[sectionId] || {};
      await updateSiteSection(sectionId, sectionData);
      alert(`${sectionId.toUpperCase()} synced with Supabase!`);
      onRefresh();
    } catch (err) {
      console.error(err);
      alert('Save failed. Check console for details.');
    } finally {
      setLoading(false);
    }
  };

  const updateField = (section: string, field: string, value: any) => {
    setLocalContent((prev: any) => ({
      ...prev,
      [section]: { ...(prev[section] || {}), [field]: value }
    }));
  };

  const updateNestedField = (section: string, field: string, nestedKey: string, value: any) => {
    setLocalContent((prev: any) => {
      const sectionData = { ...(prev[section] || {}) };
      const fieldData = sectionData[field] || {};
      const nestedData = { ...(typeof fieldData === 'object' ? fieldData : {}), [nestedKey]: value };
      return {
        ...prev,
        [section]: { ...sectionData, [field]: nestedData }
      };
    });
  };

  const triggerUpload = (
    section: string, 
    field: string, 
    index?: number, 
    subIndex?: number, 
    subSubIndex?: number, 
    isHtmlInsert?: boolean, 
    itemKey?: string,
    elementId?: string
  ) => {
    let cursorPos = 0;
    if (isHtmlInsert && elementId) {
      const el = document.getElementById(elementId) as HTMLTextAreaElement;
      if (el) cursorPos = el.selectionStart || 0;
    }
    currentUploadTarget.current = { section, field, itemKey, index, subIndex, subSubIndex, isHtmlInsert, cursorPos };
    if (fileInputRef.current) fileInputRef.current.multiple = false;
    fileInputRef.current?.click();
  };

  const triggerMultiUpload = (section: string, field: string, index: number, subIndex: number) => {
    currentUploadTarget.current = { section, field, index, subIndex, isMulti: true };
    if (fileInputRef.current) {
      fileInputRef.current.multiple = true;
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    const target = currentUploadTarget.current;
    if (!files || files.length === 0 || !target) return;

    if (target.isMulti) {
      setUploadingField(`${target.section}-multi-${target.index}-${target.subIndex}`);
      try {
        const uploadPromises = Array.from(files).map(file => uploadToCloudinary(file as File));
        const urls = await Promise.all(uploadPromises);
        
        const sectionData = { ...(localContent[target.section] || {}) };
        if (target.section === 'portfolio' && target.field === 'categories' && target.index !== undefined && target.subIndex !== undefined) {
          const categories = [...(sectionData.categories || [])];
          const folders = [...(categories[target.index].folders || [])];
          const currentItems = Array.isArray(folders[target.subIndex].items) ? [...folders[target.subIndex].items] : [];
          
          const newItems = urls.map(url => ({ name: 'Manual Upload', url, type: 'upload' }));
          folders[target.subIndex] = { ...folders[target.subIndex], items: [...currentItems, ...newItems] };
          categories[target.index] = { ...categories[target.index], folders };
          updateField(target.section, target.field, categories);
        }
      } catch (err) {
        console.error("Multi-upload error:", err);
        alert("Some uploads failed.");
      } finally {
        setUploadingField(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
          fileInputRef.current.multiple = false;
        }
      }
      return;
    }

    const file = files[0];

    // Video size check
    if (file.type.startsWith('video/')) {
      const maxSize = 10 * 1024 * 1024; // 10MB hard limit
      if (file.size > maxSize) {
        alert('Video size is too large! Please upload a video smaller than 10MB for better performance. Recommended size is under 5MB.');
        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
      }
    }

    setUploadingField(`${target.section}-${target.field}-${target.index}`);
    try {
      const url = await uploadToCloudinary(file);
      const sectionData = { ...(localContent[target.section] || {}) };
      const fieldName = target.field;
      
      if (target.isHtmlInsert && target.index !== undefined && target.itemKey) {
        const items = Array.isArray(sectionData[fieldName]) ? [...sectionData[fieldName]] : [];
        if (items[target.index]) {
          const key = target.itemKey;
          const currentText = String(items[target.index][key] || '');
          const pos = target.cursorPos || 0;
          const imgTag = `<img src="${url}" class="w-full rounded-[2rem] my-10 shadow-2xl border border-gray-100" alt="Content Image" />`;
          const newText = currentText.slice(0, pos) + imgTag + currentText.slice(pos);
          items[target.index] = { ...items[target.index], [key]: newText };
          updateField(target.section, fieldName, items);
        }
        return;
      }

      const items = Array.isArray(sectionData[fieldName]) ? [...sectionData[fieldName]] : [];
      if (target.index !== undefined && items[target.index]) {
        let key = 'url';
        if (target.section === 'about' || target.section === 'casestudies') key = 'img';
        if (target.section === 'showcase') key = 'url';
        if (target.section === 'blog') key = 'image';
        if (target.section === 'clientlogos') key = 'url';
        
        // Special handling for portfolio folder thumbnails
        if (target.section === 'portfolio' && target.field === 'categories' && target.subIndex !== undefined) {
          const categories = [...items];
          const folders = [...(categories[target.index].folders || [])];
          if (folders[target.subIndex]) {
            folders[target.subIndex] = { ...folders[target.subIndex], thumbnail: url };
            categories[target.index] = { ...categories[target.index], folders };
            updateField(target.section, target.field, categories);
          }
          return;
        }

        // Special handling for portfolio category thumbnails
        if (target.section === 'portfolio' && target.field === 'categories' && target.subIndex === undefined) {
          const categories = [...items];
          if (categories[target.index]) {
            categories[target.index] = { ...categories[target.index], thumbnail: url };
            updateField(target.section, target.field, categories);
          }
          return;
        }

        items[target.index] = { ...items[target.index], [key]: url };
        updateField(target.section, fieldName, items);
      } else if (target.index === undefined) {
        updateField(target.section, target.field, url);
      }
    } catch (err) {
      console.error("Upload Error:", err);
      alert('Upload failed.');
    } finally {
      setUploadingField(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const renderMediaPreview = (url: string, type: 'image' | 'video') => {
    if (!url || typeof url !== 'string' || !url.startsWith('http')) return null;
    return (
      <div className="mt-2 mb-3 w-full max-w-[180px] aspect-video rounded-xl overflow-hidden border border-gray-100 bg-gray-50 shadow-sm group relative">
        {type === 'image' ? (
          <img src={url} className="w-full h-full object-cover" alt="Preview" referrerPolicy="no-referrer" />
        ) : (
          <video src={url} className="w-full h-full object-cover" muted playsInline onMouseOver={e => e.currentTarget.play()} onMouseOut={e => {e.currentTarget.pause(); e.currentTarget.currentTime = 0;}} />
        )}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
          <span className="text-[7px] font-black text-white uppercase tracking-widest">Preview</span>
        </div>
      </div>
    );
  };

  const renderInput = (section: string, field: string, label: string, type: 'text' | 'textarea' | 'image' | 'video' = 'text') => {
    const rawValue = localContent[section]?.[field];
    const value = rawValue === undefined || rawValue === null ? '' : String(rawValue);
    
    return (
      <div className="mb-6">
        <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest block mb-2">{label}</label>
        {(type === 'image' || type === 'video') && renderMediaPreview(value, type)}
        {type === 'textarea' ? (
          <textarea rows={8} className="w-full bg-gray-50 border border-gray-100 px-5 py-4 rounded-2xl text-xs font-bold outline-none focus:border-[#00C2CB] transition-colors" value={value} onChange={(e) => updateField(section, field, e.target.value)} />
        ) : (
          <div className="flex flex-col sm:flex-row gap-2">
            <input className="flex-1 bg-gray-50 border border-gray-100 px-5 py-4 rounded-2xl text-xs font-bold outline-none focus:border-[#00C2CB] transition-colors" value={value} onChange={(e) => updateField(section, field, e.target.value)} />
            {(type === 'image' || type === 'video') && (
              <button onClick={() => triggerUpload(section, field)} className="bg-[#00C2CB] text-white px-6 py-4 sm:py-2 rounded-2xl text-[9px] font-black uppercase tracking-widest shadow-md hover:bg-black transition-all">
                {uploadingField === `${section}-${field}-undefined` ? '...' : 'UPLOAD'}
              </button>
            )}
          </div>
        )}
        {type === 'video' && (
          <p className="mt-2 text-[8px] font-bold text-red-400 uppercase tracking-widest">
            ⚠️ Recommended: Video size should be less than 5MB for fast loading. Max limit: 10MB.
          </p>
        )}
      </div>
    );
  };

  const renderListEditor = (section: string, title: string, fields: { key: string; label: string; type?: 'text' | 'textarea' | 'image' | 'video' }[], fieldName: string = 'items') => {
    const items = Array.isArray(localContent[section]?.[fieldName]) ? localContent[section][fieldName] : [];
    return (
      <div className="space-y-8">
        <h4 className="text-[10px] font-black text-[#050709] uppercase tracking-widest">{title}</h4>
        {items.map((item: any, idx: number) => {
          if (!item) return null;
          return (
            <div key={idx} className="bg-gray-50 p-6 md:p-8 rounded-[2rem] border border-gray-100 relative group">
              <button className="absolute top-4 right-6 text-red-500 font-black uppercase text-[8px] md:opacity-0 md:group-hover:opacity-100 transition-opacity" onClick={() => {
                const newItems = [...items];
                newItems.splice(idx, 1);
                updateField(section, fieldName, newItems);
              }}>Delete Item</button>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mt-4">
                {fields.map(f => {
                  const editorId = `editor-${section}-${fieldName}-${idx}-${f.key}`;
                  const rawVal = item[f.key];
                  const val = rawVal === undefined || rawVal === null ? '' : String(rawVal);
                  
                  return (
                    <div key={f.key} className={f.type === 'textarea' ? 'md:col-span-2' : ''}>
                      <div className="flex justify-between items-center mb-2">
                        <label className="text-[8px] font-black text-gray-400 uppercase tracking-widest block">{f.label}</label>
                        {f.type === 'textarea' && String(f.label).includes('HTML') && (
                          <button 
                            onClick={() => triggerUpload(section, fieldName, idx, undefined, undefined, true, f.key, editorId)}
                            className="text-[8px] font-black text-[#00C2CB] uppercase tracking-widest flex items-center gap-1 hover:text-[#050709] transition-colors"
                          >
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                            {uploadingField === `${section}-${fieldName}-${idx}` ? 'UPLOADING...' : 'IMAGE'}
                          </button>
                        )}
                      </div>
                      {(f.type === 'image' || f.type === 'video') && renderMediaPreview(val, f.type)}
                      {f.type === 'textarea' ? (
                        <textarea 
                          id={editorId}
                          className="w-full bg-white border border-gray-200 px-4 py-3 rounded-xl text-xs font-bold min-h-[120px]" 
                          value={val} 
                          onChange={(e) => {
                            const newItems = [...items];
                            newItems[idx] = { ...newItems[idx], [f.key]: e.target.value };
                            updateField(section, fieldName, newItems);
                          }} 
                        />
                      ) : (
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input className="flex-1 bg-white border border-gray-200 px-4 py-3 rounded-xl text-xs font-bold" value={val} onChange={(e) => {
                            const newItems = [...items];
                            newItems[idx] = { ...newItems[idx], [f.key]: e.target.value };
                            updateField(section, fieldName, newItems);
                          }} />
                          {(f.type === 'image' || f.type === 'video') && (
                            <button onClick={() => triggerUpload(section, fieldName, idx)} className="bg-[#00C2CB] text-white px-4 py-3 sm:py-2 rounded-xl text-[8px] font-black uppercase tracking-widest">
                              {uploadingField === `${section}-${fieldName}-${idx}` ? '...' : 'UP'}
                            </button>
                          )}
                        </div>
                      )}
                      {f.type === 'video' && (
                        <p className="mt-2 text-[7px] font-bold text-red-400 uppercase tracking-widest">
                          ⚠️ Max 10MB. Recommended &lt; 5MB.
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
        <button className="w-full py-4 border-2 border-dashed border-[#00C2CB]/30 text-[#00C2CB] font-black uppercase text-[9px] tracking-widest rounded-2xl hover:bg-[#00C2CB] hover:text-white transition-all" onClick={() => {
          const newItem = fields.reduce((acc, f) => ({ ...acc, [f.key]: '' }), {});
          updateField(section, fieldName, [...items, newItem]);
        }}>+ ADD NEW {title.slice(0, -1)}</button>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-[300] bg-black/80 backdrop-blur-md flex items-center justify-center p-0 md:p-4">
      <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
      <div className="bg-white w-full md:max-w-6xl h-full md:h-[90vh] md:rounded-[3.5rem] overflow-hidden flex flex-col shadow-2xl">
        <div className="bg-[#050709] px-6 md:px-10 py-6 md:py-8 flex justify-between items-center text-white shrink-0">
          <div className="flex items-center gap-3 md:gap-4">
            <div className="w-10 h-10 md:w-12 md:h-12 bg-[#00C2CB] rounded-xl md:rounded-2xl flex items-center justify-center font-black text-white shadow-lg text-sm">SD</div>
            <div>
              <h2 className="font-black uppercase tracking-tighter text-lg md:text-2xl leading-none">ADMIN</h2>
              <p className="text-[7px] md:text-[8px] font-bold tracking-[0.3em] uppercase opacity-40 mt-1">v4.0 MOBILE SYNC</p>
            </div>
          </div>
          <button onClick={onClose} className="w-10 h-10 md:w-12 md:h-12 hover:bg-white/10 rounded-full flex items-center justify-center transition-all text-xl md:text-2xl font-light">×</button>
        </div>

        <div className="flex flex-1 overflow-hidden flex-col md:flex-row">
          <div className="w-full md:w-64 bg-gray-50 border-b md:border-b-0 md:border-r border-gray-100 p-4 md:p-8 overflow-x-auto md:overflow-y-auto flex flex-row md:flex-col gap-2 md:gap-3 scrollbar-hide shrink-0">
            {tabs.map(tab => (
              <button 
                key={tab} 
                onClick={() => setActiveTab(tab)} 
                className={`text-left px-4 md:px-6 py-2 md:py-4 rounded-xl md:rounded-[1.5rem] text-[8px] md:text-[9px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${activeTab === tab ? 'bg-[#00C2CB] text-white shadow-lg md:translate-x-2' : 'text-gray-400 hover:bg-white hover:text-[#050709]'}`}
              >
                {tab.replace('_', ' ')}
              </button>
            ))}
          </div>

          <div className="flex-1 p-6 md:p-12 overflow-y-auto scrollbar-hide bg-white">
            <div className="max-w-4xl mx-auto">
              <header className="mb-8 md:mb-12">
                <h3 className="text-[24px] md:text-[32px] font-black lowercase capitalize tracking-tighter text-[#050709] mb-2">{activeTab.replace('_', ' ')}</h3>
                <div className="h-1.5 w-16 md:w-20 bg-[#00C2CB] rounded-full"></div>
              </header>

              {activeTab === 'navbar' && (
                <div className="space-y-6">
                  {renderInput('navbar', 'logoText', 'Logo Text')}
                  {renderInput('navbar', 'logoUrl', 'Logo Image (next to text)', 'image')}
                </div>
              )}

              {activeTab === 'hero' && (
                <div className="space-y-6">
                  {renderInput('hero', 'videoUrl', 'Hero Background Video URL', 'video')}
                  {renderInput('hero', 'mobileVideoUrl', 'Mobile size Hero Background Video URL', 'video')}
                  {renderInput('hero', 'posterUrl', 'Hero Poster Image (Shows while video loads)', 'image')}
                </div>
              )}

              {activeTab === 'whatwedo' && (
                <div className="space-y-6">
                  {renderInput('whatwedo', 'title', 'Main Title')}
                  {renderInput('whatwedo', 'description', 'Description Paragraph', 'textarea')}
                </div>
              )}

              {activeTab === 'clientlogos' && renderListEditor('clientlogos', 'CLIENT LOGOS', [
                { key: 'url', label: 'Logo Image', type: 'image' }
              ], 'logos')}

              {activeTab === 'privacy' && (
                <div className="space-y-6">
                  {renderInput('privacy', 'title', 'Page Title')}
                  {renderInput('privacy', 'content', 'Content (HTML)', 'textarea')}
                </div>
              )}

              {activeTab === 'terms' && (
                <div className="space-y-6">
                  {renderInput('terms', 'title', 'Page Title')}
                  {renderInput('terms', 'content', 'Content (HTML)', 'textarea')}
                </div>
              )}

              {activeTab === 'contact' && (
                <div className="space-y-6">
                  {renderInput('contact', 'address', 'Office Address')}
                  {renderInput('contact', 'email', 'Public Email')}
                </div>
              )}

              {activeTab === 'footer' && (
                <div className="space-y-12">
                  <div className="bg-gray-50 p-6 md:p-8 rounded-[2rem] border border-gray-100">
                    <h4 className="text-[10px] font-black uppercase mb-6">General</h4>
                    {renderInput('footer', 'newsletterTitle', 'Newsletter Header')}
                    {renderInput('footer', 'bgText', 'Watermark Text')}
                  </div>
                  <div className="bg-gray-50 p-6 md:p-8 rounded-[2rem] border border-gray-100">
                    <h4 className="text-[10px] font-black uppercase mb-6">Social Links</h4>
                    <div className="space-y-4">
                      {['instagram', 'facebook', 'tiktok'].map(platform => (
                        <div key={platform}>
                          <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest block mb-2">{platform}</label>
                          <input 
                            className="w-full bg-white border border-gray-200 px-4 py-3 rounded-xl text-xs font-bold" 
                            value={localContent.footer?.socialLinks?.[platform] || ''} 
                            onChange={(e) => updateNestedField('footer', 'socialLinks', platform, e.target.value)} 
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'stats' && renderListEditor('stats', 'STATISTICS', [
                { key: 'value', label: 'Value' },
                { key: 'label', label: 'Label' }
              ])}

              {activeTab === 'casestudies' && renderListEditor('casestudies', 'CASE STUDIES', [
                { key: 'tag', label: 'Category Tag' },
                { key: 'title', label: 'Main Title' },
                { key: 'desc', label: 'Description Text' },
                { key: 'img', label: 'Background Image', type: 'image' }
              ])}

              {activeTab === 'showcase' && renderListEditor('showcase', '4K SHOWCASE ITEMS', [
                { key: 'url', label: 'Media URL', type: 'video' },
                { key: 'type', label: 'Type (image/video)' }
              ])}

              {activeTab === 'services' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                  {renderInput('services', 'logoLine1', 'Logo Top Line')}
                  {renderInput('services', 'logoLine2', 'Logo Bottom Line (HTML)')}
                  {renderInput('services', 's1', 'Service 1')}
                  {renderInput('services', 's2', 'Service 2')}
                  {renderInput('services', 's3', 'Service 3')}
                  {renderInput('services', 's4', 'Service 4')}
                  {renderInput('services', 's5', 'Service 5')}
                  {renderInput('services', 's6', 'Service 6')}
                </div>
              )}

              {activeTab === 'services_list' && renderListEditor('services_list', 'CORE SERVICES', [
                { key: 'id', label: 'Service Slug' },
                { key: 'title', label: 'Service Title' },
                { key: 'desc', label: 'Brief Description', type: 'textarea' },
                { key: 'content', label: 'Full Content (HTML allowed)', type: 'textarea' }
              ])}

              {activeTab === 'about' && (
                <div className="space-y-12">
                  <div className="bg-gray-50 p-6 md:p-8 rounded-[2rem] border border-gray-100">
                    <h4 className="text-[10px] font-black uppercase mb-6">Introduction</h4>
                    {renderInput('about', 'introTitle', 'Intro Title')}
                    {renderInput('about', 'introText', 'Intro Description', 'textarea')}
                    {renderInput('about', 'introImg', 'Intro Image', 'image')}
                  </div>
                  {renderListEditor('about', 'TEAM MEMBERS', [
                    { key: 'name', label: 'Member Name' },
                    { key: 'role', label: 'Role' },
                    { key: 'img', label: 'Member Photo', type: 'image' }
                  ], 'teamMembers')}
                </div>
              )}

              {activeTab === 'portfolio_teaser' && (
                <div className="space-y-6">
                  {renderInput('portfolio_teaser', 'title1', 'Title Part 1 (Cyan)')}
                  {renderInput('portfolio_teaser', 'title2', 'Title Part 2 (Black)')}
                  {renderInput('portfolio_teaser', 'mainImg', 'Main Image', 'image')}
                </div>
              )}

              {activeTab === 'blog' && (
                <div className="space-y-12">
                  <div className="bg-gray-50 p-6 md:p-8 rounded-[2rem] border border-gray-100 mb-8">
                     {renderInput('blog', 'mainTitle', 'Blog Title (HTML)')}
                     {renderInput('blog', 'subTitle', 'Subtitle')}
                  </div>
                  {renderListEditor('blog', 'BLOG POSTS', [
                    { key: 'id', label: 'Slug / ID' },
                    { key: 'title', label: 'Post Title' },
                    { key: 'description', label: 'Summary' },
                    { key: 'image', label: 'Post Image', type: 'image' },
                    { key: 'content', label: 'Full Content (HTML)', type: 'textarea' }
                  ])}
                </div>
              )}

              {activeTab === 'portfolio' && (
                <div className="space-y-16">
                  {(Array.isArray(localContent.portfolio?.categories) ? localContent.portfolio.categories : []).map((cat: any, i: number) => {
                    if (!cat) return null;
                    return (
                      <div key={i} className="bg-gray-50 rounded-[2.5rem] md:rounded-[3rem] p-6 md:p-10 border border-gray-100 relative group shadow-sm">
                        <button className="absolute top-6 md:top-8 right-6 md:right-8 text-red-500 font-black uppercase text-[8px]" onClick={() => {
                          const newCats = [...(localContent.portfolio?.categories || [])];
                          newCats.splice(i, 1);
                          updateField('portfolio', 'categories', newCats);
                        }}>Delete Tab</button>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10 mt-4">
                          <div>
                            <label className="text-[9px] font-black text-[#00C2CB] uppercase tracking-[0.3em] block mb-4">Tab Name</label>
                            <input className="bg-white border border-gray-100 text-lg md:text-2xl font-black uppercase tracking-tighter text-[#050709] px-6 py-4 rounded-2xl w-full outline-none focus:border-[#00C2CB]" value={cat.title || ''} placeholder="TAB NAME" onChange={(e) => {
                              const newCats = [...(localContent.portfolio?.categories || [])];
                              if (newCats[i]) {
                                newCats[i] = { ...newCats[i], title: e.target.value };
                                updateField('portfolio', 'categories', newCats);
                              }
                            }} />
                          </div>
                          <div>
                            <label className="text-[9px] font-black text-[#00C2CB] uppercase tracking-[0.3em] block mb-4">Tab Thumbnail</label>
                            {renderMediaPreview(cat.thumbnail, 'image')}
                            <div className="flex gap-2">
                              <input className="flex-1 bg-white border border-gray-100 px-6 py-4 rounded-2xl text-xs font-bold outline-none focus:border-[#00C2CB]" value={cat.thumbnail || ''} placeholder="Thumbnail URL" onChange={(e) => {
                                const newCats = [...(localContent.portfolio?.categories || [])];
                                if (newCats[i]) {
                                  newCats[i] = { ...newCats[i], thumbnail: e.target.value };
                                  updateField('portfolio', 'categories', newCats);
                                }
                              }} />
                              <button onClick={() => triggerUpload('portfolio', 'categories', i)} className="bg-[#00C2CB] text-white px-6 py-4 rounded-2xl text-[9px] font-black uppercase tracking-widest shadow-md">
                                {uploadingField === `portfolio-categories-${i}` ? '...' : 'UP'}
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-8">
                          {(Array.isArray(cat.folders) ? cat.folders : []).map((folder: any, fi: number) => {
                            if (!folder) return null;
                            return (
                              <div key={fi} className="bg-white border border-gray-100 p-6 md:p-8 rounded-[2rem] shadow-sm relative group/folder">
                                <button className="absolute top-4 right-6 text-red-400 font-black text-[8px] uppercase" onClick={() => {
                                  const newCats = [...(localContent.portfolio?.categories || [])];
                                  if (newCats[i] && newCats[i].folders) {
                                    const newFolders = [...newCats[i].folders];
                                    newFolders.splice(fi, 1);
                                    newCats[i] = { ...newCats[i], folders: newFolders };
                                    updateField('portfolio', 'categories', newCats);
                                  }
                                }}>Delete Folder</button>
                                
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 mt-4">
                                  <div>
                                      <label className="text-[8px] font-black text-gray-400 uppercase tracking-widest block mb-2">Folder Name</label>
                                      <input className="w-full bg-gray-50 border-none px-4 py-3 rounded-xl text-xs font-black uppercase" value={folder.name || ''} onChange={(e) => {
                                        const newCats = [...(localContent.portfolio?.categories || [])];
                                        if (newCats[i] && Array.isArray(newCats[i].folders)) {
                                          const newFolders = [...newCats[i].folders];
                                          if (newFolders[fi]) {
                                            newFolders[fi] = { ...newFolders[fi], name: e.target.value };
                                            newCats[i] = { ...newCats[i], folders: newFolders };
                                            updateField('portfolio', 'categories', newCats);
                                          }
                                        }
                                      }} />
                                  </div>
                                  <div>
                                      <label className="text-[8px] font-black text-gray-400 uppercase tracking-widest block mb-2">Media Type</label>
                                      <select className="w-full bg-gray-50 border-none px-4 py-3 rounded-xl text-xs font-black uppercase" value={folder.mediaType || 'images'} onChange={(e) => {
                                        const newCats = [...(localContent.portfolio?.categories || [])];
                                        if (newCats[i] && Array.isArray(newCats[i].folders)) {
                                          const newFolders = [...newCats[i].folders];
                                          if (newFolders[fi]) {
                                            newFolders[fi] = { ...newFolders[fi], mediaType: e.target.value };
                                            newCats[i] = { ...newCats[i], folders: newFolders };
                                            updateField('portfolio', 'categories', newCats);
                                          }
                                        }
                                      }}>
                                        <option value="images">Gallery (Images)</option>
                                        <option value="videos">Showreel (Videos)</option>
                                      </select>
                                  </div>
                                </div>
                                <div className="mb-6">
                                  <label className="text-[8px] font-black text-[#00C2CB] uppercase tracking-widest block mb-2">Folder Thumbnail</label>
                                  {renderMediaPreview(folder.thumbnail, 'image')}
                                  <div className="flex gap-2">
                                    <input className="flex-1 bg-gray-50 border-none px-4 py-3 rounded-xl text-xs font-bold" value={folder.thumbnail || ''} placeholder="Thumbnail URL" onChange={(e) => {
                                      const newCats = [...(localContent.portfolio?.categories || [])];
                                      if (newCats[i] && Array.isArray(newCats[i].folders)) {
                                        const newFolders = [...newCats[i].folders];
                                        if (newFolders[fi]) {
                                          newFolders[fi] = { ...newFolders[fi], thumbnail: e.target.value };
                                          newCats[i] = { ...newCats[i], folders: newFolders };
                                          updateField('portfolio', 'categories', newCats);
                                        }
                                      }
                                    }} />
                                    <button onClick={() => triggerUpload('portfolio', 'categories', i, fi)} className="bg-[#00C2CB] text-white px-4 py-3 rounded-xl text-[8px] font-black uppercase tracking-widest">
                                      {uploadingField === `portfolio-categories-${i}` ? '...' : 'UP'}
                                    </button>
                                  </div>
                                </div>
                                <div className="mb-6">
                                  <label className="text-[8px] font-black text-[#00C2CB] uppercase tracking-widest block mb-2">Google Drive Folder Link</label>
                                  <input className="w-full bg-gray-50 border-none px-4 py-3 rounded-xl text-xs font-bold" value={folder.driveUrl || ''} placeholder="Drive URL" onChange={(e) => {
                                    const newCats = [...(localContent.portfolio?.categories || [])];
                                    if (newCats[i] && Array.isArray(newCats[i].folders)) {
                                      const newFolders = [...newCats[i].folders];
                                      if (newFolders[fi]) {
                                        newFolders[fi] = { ...newFolders[fi], driveUrl: e.target.value };
                                        newCats[i] = { ...newCats[i], folders: newFolders };
                                        updateField('portfolio', 'categories', newCats);
                                      }
                                    }
                                  }} />
                                </div>

                                <div className="mb-6">
                                  <label className="text-[8px] font-black text-[#00C2CB] uppercase tracking-widest block mb-2">Manual Image Gallery (Upload from Computer)</label>
                                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                                    {(folder.items || []).map((item: any, itemIdx: number) => (
                                      item?.url ? (
                                        <div key={itemIdx} className="relative aspect-square rounded-xl overflow-hidden border border-gray-100 group">
                                          <img src={item.url} className="w-full h-full object-cover" alt="" referrerPolicy="no-referrer" />
                                          <button 
                                            className="absolute top-1 right-1 bg-red-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px] opacity-0 group-hover:opacity-100 transition-opacity"
                                            onClick={() => {
                                              const newCats = [...(localContent.portfolio?.categories || [])];
                                              const newItems = [...(newCats[i].folders[fi].items || [])];
                                              newItems.splice(itemIdx, 1);
                                              newCats[i].folders[fi] = { ...newCats[i].folders[fi], items: newItems };
                                              updateField('portfolio', 'categories', newCats);
                                            }}
                                          >×</button>
                                        </div>
                                      ) : null
                                    ))}
                                  </div>
                                  <button 
                                    onClick={() => triggerMultiUpload('portfolio', 'categories', i, fi)}
                                    className="w-full py-3 border-2 border-dashed border-gray-200 text-gray-400 font-bold text-[10px] rounded-xl hover:border-[#00C2CB] hover:text-[#00C2CB] transition-all"
                                  >
                                    {uploadingField === `portfolio-multi-${i}-${fi}` ? 'UPLOADING...' : '+ UPLOAD IMAGES FROM COMPUTER'}
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                          <button className="w-full py-4 border-2 border-dashed border-[#00C2CB]/20 text-[#00C2CB] font-black text-[9px] rounded-3xl" onClick={() => {
                            const newCats = [...(localContent.portfolio?.categories || [])];
                            if (newCats[i]) {
                              const existingFolders = Array.isArray(newCats[i].folders) ? newCats[i].folders : [];
                              newCats[i] = { ...newCats[i], folders: [...existingFolders, { id: `folder_${Date.now()}`, name: 'NEW FOLDER', mediaType: 'images', items: [] }] };
                              updateField('portfolio', 'categories', newCats);
                            }
                          }}>+ CREATE NEW FOLDER</button>
                        </div>
                      </div>
                    );
                  })}
                  <button className="w-full py-8 border-2 border-dashed border-[#050709] text-[#050709] font-black uppercase text-xs rounded-[2.5rem] md:rounded-[3rem]" onClick={() => {
                    const newCats = Array.isArray(localContent.portfolio?.categories) ? [...localContent.portfolio.categories] : [];
                    newCats.push({ id: `cat_${Date.now()}`, title: 'NEW CATEGORY', folders: [] });
                    updateField('portfolio', 'categories', newCats);
                  }}>+ ADD NEW CATEGORY TAB</button>
                </div>
              )}

              {activeTab === 'metadata' && (
                <div className="space-y-12 pb-24">
                  <div className="bg-blue-50/50 p-6 md:p-8 rounded-[2rem] border border-blue-100 mb-8">
                    <h4 className="text-[11px] font-black text-blue-900 uppercase tracking-widest mb-2">SEO & HEAD INJECTION</h4>
                    <p className="text-[10px] text-blue-700/70 font-medium">Manage meta tags and tracking scripts for each page view. Use the slugs below to target specific sections.</p>
                  </div>

                  {['home', 'about', 'services', 'portfolio', 'contact', 'blog', 'privacy', 'terms'].map(view => (
                    <div key={view} className="bg-gray-50 p-6 md:p-10 rounded-[2.5rem] border border-gray-100">
                      <h4 className="text-[14px] font-black text-[#050709] uppercase tracking-tighter mb-8 flex items-center gap-2">
                        <span className="w-2 h-2 bg-[#00C2CB] rounded-full"></span>
                        {view}
                      </h4>
                      <div className="space-y-6">
                        {renderInput('metadata', `${view}_title`, 'SEO Browser Title')}
                        {renderInput('metadata', `${view}_description`, 'Meta Description', 'textarea')}
                        <div className="mb-6">
                           <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest block mb-2">Custom Head HTML (e.g. Analytics, OG Tags)</label>
                           <textarea 
                             rows={6} 
                             className="w-full bg-white border border-gray-100 px-5 py-4 rounded-2xl text-[10px] font-mono outline-none focus:border-[#00C2CB] transition-colors" 
                             value={localContent.metadata?.[`${view}_head`] || ''} 
                             onChange={(e) => updateNestedField('metadata', 'metadata', `${view}_head`, e.target.value)} 
                           />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-12 md:mt-20 pt-8 md:pt-10 border-t border-gray-100 flex flex-col sm:flex-row gap-4 md:gap-6 pb-20">
                <button onClick={() => handleSave(activeTab)} disabled={loading} className="flex-1 bg-[#050709] text-white font-black py-5 md:py-6 rounded-2xl md:rounded-[2rem] uppercase text-[10px] md:text-[11px] disabled:opacity-50 hover:bg-[#00C2CB] transition-all">
                  {loading ? 'SYNCHRONIZING...' : `PUBLISH ${activeTab.toUpperCase()}`}
                </button>
                <button onClick={onClose} className="px-10 md:px-12 bg-gray-50 text-gray-400 font-black py-5 md:py-6 rounded-2xl md:rounded-[2rem] uppercase text-[10px] md:text-[11px] hover:bg-gray-100 transition-all">CANCEL</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;