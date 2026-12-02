import React, { useState } from 'react';
import { X, Camera, Images } from 'lucide-react';
import { WishlistItem } from '@/types';
import { useApp } from '@/contexts/AppContext';

interface MediaUploadModalProps {
  isOpen: boolean;
  item: WishlistItem | null;
  defaultType: 'reference' | 'memory';
  onClose: () => void;
}

export const MediaUploadModal: React.FC<MediaUploadModalProps> = ({
  isOpen,
  item,
  defaultType,
  onClose
}) => {
  const { addMedia, currentUser } = useApp();
  const [type, setType] = useState<'reference' | 'memory'>(defaultType);
  const [imageUrl, setImageUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [experienceDate, setExperienceDate] = useState(new Date().toISOString().split('T')[0]);

  if (!isOpen || !item) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageUrl.trim()) return;

    addMedia({
      workspaceId: 'ws-default',
      itemId: item.id,
      type,
      storagePath: `${type}s/${Date.now()}.jpg`,
      url: imageUrl.trim(),
      fileName: 'photo.jpg',
      caption: caption.trim() || undefined,
      displayOrder: 1,
      experienceDate: type === 'memory' ? experienceDate : undefined,
      uploadedBy: currentUser.id
    });

    setImageUrl('');
    setCaption('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs">
      <div className="bg-[#FAF8F5] border border-cream-300 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in duration-200">
        <div className="px-6 py-4 bg-white border-b border-cream-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {type === 'memory' ? (
              <Camera className="w-5 h-5 text-softpink-400" />
            ) : (
              <Images className="w-5 h-5 text-sage-600" />
            )}
            <div>
              <h3 className="font-serif font-bold text-lg text-stone-800">
                {type === 'memory' ? 'Add Our Memory' : 'Add Planning Reference'}
              </h3>
              <p className="text-xs text-stone-500">For: {item.title}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-stone-400 hover:text-stone-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Type selector */}
          <div className="grid grid-cols-2 gap-2 bg-cream-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setType('reference')}
              className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                type === 'reference' ? 'bg-white shadow-sm text-stone-800' : 'text-stone-500'
              }`}
            >
              Reference / Inspo
            </button>
            <button
              type="button"
              onClick={() => setType('memory')}
              className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                type === 'memory' ? 'bg-white shadow-sm text-softpink-400 font-bold' : 'text-stone-500'
              }`}
            >
              Actual Memory Photo ❤️
            </button>
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1">Image URL / Photo Link *</label>
            <input 
              type="url"
              required
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://images.unsplash.com/... or cloud image link"
              className="w-full text-xs bg-cream-50 border border-cream-300 rounded-lg px-3 py-2 text-stone-800 focus:outline-none focus:ring-2 focus:ring-sage-400"
            />
          </div>

          {imageUrl && (
            <div className="w-full h-36 rounded-lg bg-cream-200 overflow-hidden border border-cream-300">
              <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1">Caption / Special Note</label>
            <input 
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder={type === 'memory' ? 'e.g. Laughing our hearts out over dessert!' : 'e.g. Reference vibe for outdoor seating'}
              className="w-full text-xs bg-cream-50 border border-cream-300 rounded-lg px-3 py-2 text-stone-800"
            />
          </div>

          {type === 'memory' && (
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">Date of Memory</label>
              <input 
                type="date"
                value={experienceDate}
                onChange={(e) => setExperienceDate(e.target.value)}
                className="w-full text-xs bg-cream-50 border border-cream-300 rounded-lg px-3 py-2 text-stone-800"
              />
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-cream-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-stone-600 hover:text-stone-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-sage-500 hover:bg-sage-600 text-white text-xs font-semibold rounded-xl shadow-md"
            >
              Save Photograph
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
