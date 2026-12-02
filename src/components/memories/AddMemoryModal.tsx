import React, { useState, useRef } from 'react';
import {
  X,
  Camera,
  Video,
  Mic,
  Square,
  Upload,
  Trash2,
  ArrowLeft,
  ArrowRight,
  Wallet,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { MemoryAttachment, MediaKind, ItemCategory, CATEGORY_DISPLAY_NAMES } from '@/types';

interface AddMemoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultLinkedItemId?: string;
}

const ACCEPTED_MIME = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
  'video/mp4',
  'video/quicktime',
  'video/webm',
  'audio/mpeg',
  'audio/mp3',
  'audio/mp4',
  'audio/x-m4a',
  'audio/wav',
  'audio/ogg',
  'audio/webm',
];

function detectMediaKind(mime: string, name: string): MediaKind {
  const lower = (mime || name).toLowerCase();
  if (lower.startsWith('video/') || /\.(mp4|mov|webm)$/i.test(lower)) return 'video';
  if (lower.startsWith('audio/') || /\.(mp3|m4a|wav|ogg)$/i.test(lower)) return 'audio';
  return 'image';
}

async function compressImageToDataUrl(file: File): Promise<{ url: string; thumb: string }> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      if (!file.type.startsWith('image/') || file.type.includes('heic')) {
        resolve({ url: dataUrl, thumb: dataUrl });
        return;
      }
      const img = new Image();
      img.onload = () => {
        const maxDim = 1400;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ url: dataUrl, thumb: dataUrl });
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL('image/jpeg', 0.82);

        const tScale = Math.min(1, 420 / Math.max(img.width, img.height));
        const tCanvas = document.createElement('canvas');
        tCanvas.width = Math.round(img.width * tScale);
        tCanvas.height = Math.round(img.height * tScale);
        tCanvas.getContext('2d')?.drawImage(img, 0, 0, tCanvas.width, tCanvas.height);
        const thumb = tCanvas.toDataURL('image/jpeg', 0.72);
        resolve({ url: compressed, thumb });
      };
      img.onerror = () => resolve({ url: dataUrl, thumb: dataUrl });
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export const AddMemoryModal: React.FC<AddMemoryModalProps> = ({
  isOpen,
  onClose,
  defaultLinkedItemId,
}) => {
  const { items, events, birthdayEntries, addMemoryRecord, addExpense, currentUser, partnerUser } = useApp();

  const [attachments, setAttachments] = useState<MemoryAttachment[]>([]);
  const [title, setTitle] = useState('');
  const [experienceDate, setExperienceDate] = useState(new Date().toISOString().split('T')[0]);
  const [location, setLocation] = useState('');
  const [caption, setCaption] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [category, setCategory] = useState<ItemCategory | 'celebration' | 'everyday'>('everyday');
  const [linkedItemId, setLinkedItemId] = useState(defaultLinkedItemId || '');
  const [linkedEventId, setLinkedEventId] = useState('');
  const [linkedBirthdayId, setLinkedBirthdayId] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Optional inline expense tracking
  const [includeExpense, setIncludeExpense] = useState(false);
  const [expenseTitle, setExpenseTitle] = useState('');
  const [user1Paid, setUser1Paid] = useState('');
  const [user2Paid, setUser2Paid] = useState('');

  // Voice recording
  const [recording, setRecording] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  if (!isOpen) return null;

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files) return;
    setError(null);

    for (const file of Array.from(files)) {
      const kind = detectMediaKind(file.type, file.name);
      const maxSize = kind === 'video' ? 50 * 1024 * 1024 : 15 * 1024 * 1024;
      if (file.size > maxSize) {
        setError(`"${file.name}" exceeds the ${kind === 'video' ? '50MB' : '15MB'} limit.`);
        continue;
      }
      if (file.type && !ACCEPTED_MIME.includes(file.type.toLowerCase()) && !file.type.startsWith('image/') && !file.type.startsWith('video/') && !file.type.startsWith('audio/')) {
        setError(`Unsupported file format: ${file.name}`);
        continue;
      }

      if (kind === 'image') {
        const { url, thumb } = await compressImageToDataUrl(file);
        setAttachments((prev) => [
          ...prev,
          {
            id: 'att-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
            storagePath: `memories/${Date.now()}-${file.name}`,
            url,
            thumbnailUrl: thumb,
            fileName: file.name,
            fileSize: file.size,
            mimeType: file.type || 'image/jpeg',
            mediaKind: 'image',
            displayOrder: prev.length,
          },
        ]);
      } else {
        const objectUrl = URL.createObjectURL(file);
        setAttachments((prev) => [
          ...prev,
          {
            id: 'att-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
            storagePath: `memories/${Date.now()}-${file.name}`,
            url: objectUrl,
            fileName: file.name,
            fileSize: file.size,
            mimeType: file.type || (kind === 'video' ? 'video/mp4' : 'audio/mpeg'),
            mediaKind: kind,
            displayOrder: prev.length,
          },
        ]);
      }
    }
  };

  const handleAddUrlAttachment = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    try {
      new URL(trimmed);
    } catch {
      setError('Please enter a valid media URL.');
      return;
    }
    const kind = detectMediaKind('', trimmed);
    setAttachments((prev) => [
      ...prev,
      {
        id: 'att-' + Date.now(),
        storagePath: `memories/external-${Date.now()}`,
        url: trimmed,
        thumbnailUrl: kind === 'image' ? trimmed : undefined,
        fileName: trimmed.split('/').pop() || 'media',
        mimeType: kind === 'video' ? 'video/mp4' : kind === 'audio' ? 'audio/mpeg' : 'image/jpeg',
        mediaKind: kind,
        displayOrder: prev.length,
      },
    ]);
    setUrlInput('');
    setError(null);
  };

  const toggleVoiceRecording = async () => {
    if (recording && recorderRef.current) {
      recorderRef.current.stop();
      setRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setAttachments((prev) => [
          ...prev,
          {
            id: 'att-' + Date.now(),
            storagePath: `memories/voice-${Date.now()}.webm`,
            url,
            fileName: `Voice Note ${new Date().toLocaleTimeString()}.webm`,
            fileSize: blob.size,
            mimeType: 'audio/webm',
            mediaKind: 'audio',
            displayOrder: prev.length,
          },
        ]);
        stream.getTracks().forEach((t) => t.stop());
      };
      recorder.start();
      recorderRef.current = recorder;
      setRecording(true);
    } catch {
      setError('Microphone access is unavailable or was denied.');
    }
  };

  const moveAttachment = (index: number, delta: -1 | 1) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= attachments.length) return;
    setAttachments((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(nextIdx, 0, moved);
      return copy.map((a, idx) => ({ ...a, displayOrder: idx }));
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (attachments.length === 0) {
      setError('Please attach at least one photo, video, or audio recording for this memory.');
      return;
    }

    const tags = tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const createdMemory = addMemoryRecord({
      workspaceId: 'ws-default',
      title: title.trim() || undefined,
      caption: caption.trim() || undefined,
      experienceDate,
      location: location.trim() || undefined,
      associatedPeople: [currentUser.displayName, partnerUser.displayName],
      category,
      tags,
      linkedItemId: linkedItemId || undefined,
      linkedEventId: linkedEventId || undefined,
      linkedBirthdayId: linkedBirthdayId || undefined,
      attachments,
      uploadedBy: currentUser.id,
    });

    if (includeExpense) {
      const u1 = Number(user1Paid) || 0;
      const u2 = Number(user2Paid) || 0;
      if (u1 + u2 > 0) {
        addExpense({
          workspaceId: 'ws-default',
          title: expenseTitle.trim() || title.trim() || 'Memory Expense',
          currency: 'INR',
          user1Paid: u1,
          user2Paid: u2,
          paidBy: u1 > 0 && u2 > 0 ? 'split' : u1 > 0 ? 'user1' : 'user2',
          expenseDate: experienceDate,
          category: category === 'celebration' || category === 'everyday' ? 'other' : category,
          linkedMemoryId: createdMemory.id,
          linkedItemId: linkedItemId || undefined,
          linkedEventId: linkedEventId || undefined,
          createdBy: currentUser.id,
        });
      }
    }

    setAttachments([]);
    setTitle('');
    setLocation('');
    setCaption('');
    setTagsText('');
    setIncludeExpense(false);
    setExpenseTitle('');
    setUser1Paid('');
    setUser2Paid('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-900/50 backdrop-blur-xs overflow-y-auto">
      <div className="bg-[#FFF9F0] border border-[#EFE2D4] rounded-3xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-blush-100 to-peach-100 border-b border-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-white/90 flex items-center justify-center text-plum-700 shadow-2xs">
              <Camera className="w-5 h-5 text-coral-400" />
            </div>
            <div>
              <h2 className="font-serif font-bold text-xl text-plum-700">Add a Scrapbook Memory</h2>
              <p className="text-xs text-stone-600">Preserve photos, videos, or voice notes from a moment together</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full bg-white/70 hover:bg-white text-stone-600">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {error && (
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Dropzone + Voice Recording */}
          <div className="bg-white rounded-3xl border-2 border-dashed border-blush-200 p-5 text-center space-y-3">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 bg-plum-700 hover:bg-plum-800 text-white text-xs font-semibold rounded-2xl shadow-sm transition-colors">
                <Upload className="w-4 h-4" />
                <span>Upload Photos / Videos / Audio</span>
                <input
                  type="file"
                  multiple
                  accept="image/*,video/*,audio/*"
                  onChange={(e) => handleFilesSelected(e.target.files)}
                  className="hidden"
                />
              </label>

              <button
                type="button"
                onClick={toggleVoiceRecording}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-2xl border transition-colors ${
                  recording
                    ? 'bg-rose-500 border-rose-600 text-white animate-pulse'
                    : 'bg-peach-50 border-peach-200 text-plum-700 hover:bg-peach-100'
                }`}
              >
                {recording ? <Square className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                <span>{recording ? 'Stop Recording' : 'Record Voice Note'}</span>
              </button>
            </div>

            <p className="text-[11px] text-stone-400">
              Supports JPEG, PNG, WebP, HEIC, MP4, MOV, MP3, M4A, WAV (up to 15MB images/audio, 50MB video)
            </p>

            {/* Optional URL paste */}
            <div className="flex gap-2 max-w-md mx-auto pt-1">
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="Or paste an image/video URL..."
                className="flex-1 text-xs bg-[#FFF9F0] border border-[#EFE2D4] rounded-xl px-3 py-1.5"
              />
              <button
                type="button"
                onClick={handleAddUrlAttachment}
                className="px-3 py-1.5 bg-lilac-100 text-plum-700 text-xs font-semibold rounded-xl"
              >
                Add URL
              </button>
            </div>
          </div>

          {/* Attachments Preview & Reorder */}
          {attachments.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-bold text-plum-700 uppercase tracking-wider">
                Selected Attachments ({attachments.length})
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {attachments.map((att, idx) => (
                  <div key={att.id} className="bg-white rounded-2xl border border-[#EFE2D4] p-2 space-y-1.5">
                    <div className="aspect-square rounded-xl bg-cream-100 overflow-hidden flex items-center justify-center">
                      {att.mediaKind === 'image' && (
                        <img src={att.thumbnailUrl || att.url} alt={att.fileName} className="w-full h-full object-cover" />
                      )}
                      {att.mediaKind === 'video' && (
                        <div className="flex flex-col items-center gap-1 text-plum-700 p-2 text-center">
                          <Video className="w-6 h-6" />
                          <span className="text-[10px] truncate max-w-full">{att.fileName}</span>
                        </div>
                      )}
                      {att.mediaKind === 'audio' && (
                        <div className="flex flex-col items-center gap-1 text-coral-400 p-2 text-center">
                          <Mic className="w-6 h-6" />
                          <span className="text-[10px] truncate max-w-full">{att.fileName}</span>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-between px-1">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveAttachment(idx, -1)}
                          className="p-1 rounded hover:bg-peach-50 disabled:opacity-30"
                        >
                          <ArrowLeft className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === attachments.length - 1}
                          onClick={() => moveAttachment(idx, 1)}
                          className="p-1 rounded hover:bg-peach-50 disabled:opacity-30"
                        >
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAttachments((p) => p.filter((x) => x.id !== att.id))}
                        className="p-1 text-stone-400 hover:text-rose-500"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Memory Details */}
          <div className="bg-white rounded-3xl border border-[#EFE2D4] p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Memory Title (Optional)</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Rainy evening coffee"
                  className="w-full text-xs bg-[#FFF9F0] border border-[#EFE2D4] rounded-xl px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Experience Date</label>
                <input
                  type="date"
                  value={experienceDate}
                  onChange={(e) => setExperienceDate(e.target.value)}
                  className="w-full text-xs bg-[#FFF9F0] border border-[#EFE2D4] rounded-xl px-3 py-2"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Location (Optional)</label>
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Jubilee Hills"
                  className="w-full text-xs bg-[#FFF9F0] border border-[#EFE2D4] rounded-xl px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as typeof category)}
                  className="w-full text-xs bg-[#FFF9F0] border border-[#EFE2D4] rounded-xl px-3 py-2"
                >
                  <option value="everyday">Everyday Magic</option>
                  <option value="celebration">Celebration</option>
                  {(['food', 'dessert', 'shopping', 'todo', 'travel'] as const).map((c) => (
                    <option key={c} value={c}>{CATEGORY_DISPLAY_NAMES[c]}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Caption / Story (Optional)</label>
              <textarea
                rows={2}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="What made this moment unforgettable?"
                className="w-full text-xs bg-[#FFF9F0] border border-[#EFE2D4] rounded-xl px-3 py-2 resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-stone-500 mb-1">Link Wishlist Item</label>
                <select
                  value={linkedItemId}
                  onChange={(e) => setLinkedItemId(e.target.value)}
                  className="w-full text-xs bg-[#FFF9F0] border border-[#EFE2D4] rounded-xl px-2.5 py-2"
                >
                  <option value="">None</option>
                  {items.filter((i) => !i.isArchived).map((i) => (
                    <option key={i.id} value={i.id}>{i.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-stone-500 mb-1">Link Calendar Event</label>
                <select
                  value={linkedEventId}
                  onChange={(e) => setLinkedEventId(e.target.value)}
                  className="w-full text-xs bg-[#FFF9F0] border border-[#EFE2D4] rounded-xl px-2.5 py-2"
                >
                  <option value="">None</option>
                  {events.map((ev) => (
                    <option key={ev.id} value={ev.id}>{ev.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-stone-500 mb-1">Link Birthday Diary</label>
                <select
                  value={linkedBirthdayId}
                  onChange={(e) => setLinkedBirthdayId(e.target.value)}
                  className="w-full text-xs bg-[#FFF9F0] border border-[#EFE2D4] rounded-xl px-2.5 py-2"
                >
                  <option value="">None</option>
                  {birthdayEntries.map((b) => (
                    <option key={b.id} value={b.id}>{b.year}: {b.title}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Tags (comma-separated)</label>
              <input
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="e.g. coffee, anniversary, sunset"
                className="w-full text-xs bg-[#FFF9F0] border border-[#EFE2D4] rounded-xl px-3 py-2"
              />
            </div>
          </div>

          {/* Optional Expense Association */}
          <div className="bg-mint-50/70 rounded-3xl border border-mint-100 p-4 space-y-3">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-xs font-bold text-plum-700 flex items-center gap-2">
                <Wallet className="w-4 h-4" />
                Record actual money spent for this memory (optional)
              </span>
              <input
                type="checkbox"
                checked={includeExpense}
                onChange={(e) => setIncludeExpense(e.target.checked)}
                className="rounded text-plum-700"
              />
            </label>

            {includeExpense && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <input
                  value={expenseTitle}
                  onChange={(e) => setExpenseTitle(e.target.value)}
                  placeholder="Expense label"
                  className="text-xs bg-white border border-mint-200 rounded-xl px-3 py-2"
                />
                <input
                  type="number"
                  min="0"
                  value={user1Paid}
                  onChange={(e) => setUser1Paid(e.target.value)}
                  placeholder="Alex paid (₹)"
                  className="text-xs bg-white border border-mint-200 rounded-xl px-3 py-2"
                />
                <input
                  type="number"
                  min="0"
                  value={user2Paid}
                  onChange={(e) => setUser2Paid(e.target.value)}
                  placeholder="Sam paid (₹)"
                  className="text-xs bg-white border border-mint-200 rounded-xl px-3 py-2"
                />
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-semibold text-stone-600 hover:bg-peach-50 rounded-2xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-plum-700 hover:bg-plum-800 text-white text-xs font-semibold rounded-2xl shadow-md flex items-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" />
              Save Memory
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
