import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageCircleHeart,
  Plus,
  Star,
  Archive,
  Trash2,
  MailOpen,
  Mail,
  Search,
  Clock,
  Send,
} from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { LoveNote } from '@/types';

export const LoveNotesPage: React.FC = () => {
  const {
    loveNotes,
    addLoveNote,
    deleteLoveNote,
    markNoteRead,
    toggleNoteFavourite,
    archiveLoveNote,
    currentUser,
    partnerUser,
  } = useApp();

  const [tab, setTab] = useState<'received' | 'sent' | 'favourites' | 'archived'>('received');
  const [searchQuery, setSearchQuery] = useState('');
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [selectedNote, setSelectedNote] = useState<LoveNote | null>(null);

  // Compose state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [scheduledRevealAt, setScheduledRevealAt] = useState('');

  const now = new Date();

  const isNoteVisibleToRecipient = (note: LoveNote) => {
    if (!note.scheduledRevealAt) return true;
    return new Date(note.scheduledRevealAt) <= now;
  };

  const unreadCount = useMemo(
    () =>
      loveNotes.filter(
        (n) =>
          n.authorId !== currentUser.id &&
          !n.isArchived &&
          !n.isRead &&
          isNoteVisibleToRecipient(n)
      ).length,
    [loveNotes, currentUser.id]
  );

  const filteredNotes = useMemo(() => {
    return loveNotes
      .filter((note) => {
        if (tab === 'archived') return note.isArchived;
        if (note.isArchived) return false;

        if (tab === 'received') {
          return note.authorId !== currentUser.id && isNoteVisibleToRecipient(note);
        }
        if (tab === 'sent') {
          return note.authorId === currentUser.id;
        }
        if (tab === 'favourites') {
          const canSee = note.authorId === currentUser.id || isNoteVisibleToRecipient(note);
          return canSee && note.isFavourited;
        }
        return true;
      })
      .filter((note) => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
          (note.title?.toLowerCase().includes(q) ?? false) ||
          note.content.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [loveNotes, tab, searchQuery, currentUser.id]);

  const handleOpenNote = (note: LoveNote) => {
    setSelectedNote(note);
    if (note.authorId !== currentUser.id && !note.isRead) {
      markNoteRead(note.id);
    }
  };

  const handleSendNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    addLoveNote({
      workspaceId: 'ws-default',
      authorId: currentUser.id,
      title: title.trim() || undefined,
      content: content.trim(),
      isFavourited: false,
      isArchived: false,
      scheduledRevealAt: scheduledRevealAt || undefined,
    });

    setTitle('');
    setContent('');
    setScheduledRevealAt('');
    setIsComposeOpen(false);
    setTab('sent');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-stone-800 flex items-center gap-3">
            <MessageCircleHeart className="w-7 h-7 text-softpink-400" />
            Little Love Notes
          </h1>
          <p className="text-stone-500 text-sm mt-1">
            Handwritten letters, appreciation notes, and timed keepsakes for {partnerUser.displayName}
          </p>
        </div>

        <button
          onClick={() => setIsComposeOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-softpink-400 hover:bg-rose-500 text-white font-semibold text-sm rounded-xl shadow-md transition-colors"
        >
          <Plus className="w-4 h-4" />
          Write a Letter
        </button>
      </div>

      {/* Tabs + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {[
            { id: 'received', label: `Inbox${unreadCount > 0 ? ` (${unreadCount})` : ''}` },
            { id: 'sent', label: 'Sent by Me' },
            { id: 'favourites', label: 'Favourites' },
            { id: 'archived', label: 'Archive' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap border transition-colors ${
                tab === t.id
                  ? 'bg-softpink-400 border-softpink-400 text-white shadow-sm'
                  : 'bg-white border-cream-300 text-stone-600 hover:bg-cream-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search letters..."
            className="w-full text-xs pl-9 pr-3 py-2 bg-white border border-cream-300 rounded-xl text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-softpink-300"
          />
        </div>
      </div>

      {/* Letters Grid */}
      {filteredNotes.length === 0 ? (
        <div className="bg-white rounded-3xl border border-cream-300 p-14 text-center">
          <div className="text-5xl mb-3">💌</div>
          <h3 className="font-serif text-xl font-semibold text-stone-700 mb-2">
            {tab === 'received' ? 'Your letterbox is waiting' : 'No letters here yet'}
          </h3>
          <p className="text-sm text-stone-500 max-w-md mx-auto">
            Leave little reminders of why you appreciate {partnerUser.displayName}, or schedule one for an anniversary morning.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <AnimatePresence>
            {filteredNotes.map((note) => {
              const isFromMe = note.authorId === currentUser.id;
              const isUnread = !isFromMe && !note.isRead;
              const isScheduledFuture =
                note.scheduledRevealAt && new Date(note.scheduledRevealAt) > now;

              return (
                <motion.div
                  key={note.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  onClick={() => handleOpenNote(note)}
                  className={`cursor-pointer rounded-2xl p-5 border transition-all hover:shadow-md flex flex-col justify-between relative ${
                    isUnread
                      ? 'bg-gradient-to-br from-rose-50 to-cream-50 border-softpink-300 shadow-sm'
                      : 'bg-[#FFFDF9] border-cream-300 shadow-2xs'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-stone-500">
                        {isUnread ? (
                          <>
                            <Mail className="w-3.5 h-3.5 text-softpink-400" />
                            <span className="text-rose-600">Unread letter</span>
                          </>
                        ) : (
                          <>
                            <MailOpen className="w-3.5 h-3.5 text-stone-400" />
                            <span>{isFromMe ? `To ${partnerUser.displayName}` : `From ${partnerUser.displayName}`}</span>
                          </>
                        )}
                      </span>

                      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => toggleNoteFavourite(note.id)}
                          className="p-1 rounded-lg hover:bg-cream-200/70 transition-colors"
                          title="Favourite"
                        >
                          <Star
                            className={`w-4 h-4 ${
                              note.isFavourited ? 'fill-amber-400 text-amber-400' : 'text-stone-300'
                            }`}
                          />
                        </button>
                        {!note.isArchived && (
                          <button
                            type="button"
                            onClick={() => archiveLoveNote(note.id)}
                            className="p-1 rounded-lg hover:bg-cream-200/70 text-stone-400 hover:text-stone-600"
                            title="Archive"
                          >
                            <Archive className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {isFromMe && (
                          <button
                            type="button"
                            onClick={() => deleteLoveNote(note.id)}
                            className="p-1 rounded-lg hover:bg-rose-50 text-stone-400 hover:text-rose-500"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {note.title && (
                      <h3 className="font-serif text-lg font-bold text-stone-800 mb-2">{note.title}</h3>
                    )}

                    <p className="font-serif italic text-sm text-stone-700 leading-relaxed line-clamp-4 whitespace-pre-wrap">
                      "{note.content}"
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-cream-200 flex items-center justify-between text-[11px] text-stone-400">
                    <span>
                      {new Date(note.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                    {isScheduledFuture && (
                      <span className="inline-flex items-center gap-1 text-amber-600 font-medium">
                        <Clock className="w-3 h-3" />
                        Opens {new Date(note.scheduledRevealAt!).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Letter Reader Modal */}
      <AnimatePresence>
        {selectedNote && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setSelectedNote(null)} />
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="relative bg-[#FFFDF8] border border-cream-300 rounded-3xl shadow-2xl w-full max-w-lg p-7 sm:p-9 space-y-5"
            >
              <div className="flex items-center justify-between border-b border-cream-200 pb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-softpink-400">
                  {selectedNote.authorId === currentUser.id
                    ? `To ${partnerUser.displayName}`
                    : `From ${partnerUser.displayName}`}
                </span>
                <span className="text-xs text-stone-400">
                  {new Date(selectedNote.createdAt).toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
              </div>

              {selectedNote.title && (
                <h2 className="font-serif text-2xl font-bold text-stone-800">{selectedNote.title}</h2>
              )}

              <div className="font-serif text-base text-stone-700 leading-relaxed whitespace-pre-wrap max-h-[55vh] overflow-y-auto pr-1">
                {selectedNote.content}
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-cream-200">
                <button
                  type="button"
                  onClick={() => {
                    toggleNoteFavourite(selectedNote.id);
                    setSelectedNote({ ...selectedNote, isFavourited: !selectedNote.isFavourited });
                  }}
                  className="flex items-center gap-1.5 text-xs font-semibold text-stone-600 hover:text-amber-600"
                >
                  <Star className={`w-4 h-4 ${selectedNote.isFavourited ? 'fill-amber-400 text-amber-400' : ''}`} />
                  {selectedNote.isFavourited ? 'Favourited' : 'Add to Favourites'}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedNote(null)}
                  className="px-4 py-2 bg-stone-800 text-white text-xs font-semibold rounded-xl hover:bg-stone-700"
                >
                  Close Letter
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Compose Modal */}
      <AnimatePresence>
        {isComposeOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsComposeOpen(false)} />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative bg-[#FFFDF9] rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-cream-300"
            >
              <div className="p-6 border-b border-cream-200 bg-gradient-to-r from-rose-50 to-cream-100">
                <h2 className="font-serif text-xl font-bold text-stone-800 flex items-center gap-2">
                  <MessageCircleHeart className="w-5 h-5 text-softpink-400" />
                  Write a Letter to {partnerUser.displayName}
                </h2>
              </div>

              <form onSubmit={handleSendNote} className="p-6 space-y-4">
                <div>
                  <label className="text-xs font-semibold text-stone-600 uppercase tracking-wide mb-1 block">
                    Subject / Heading (Optional)
                  </label>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Just because I appreciate you..."
                    className="w-full px-3 py-2 border border-cream-300 bg-white rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-softpink-300"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-stone-600 uppercase tracking-wide mb-1 block">
                    Your Letter *
                  </label>
                  <textarea
                    required
                    rows={6}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder={`Dear ${partnerUser.displayName}, ...`}
                    className="w-full px-3 py-2.5 border border-cream-300 bg-white rounded-xl text-sm font-serif leading-relaxed focus:outline-none focus:ring-2 focus:ring-softpink-300 resize-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-stone-600 uppercase tracking-wide mb-1 block">
                    Schedule Reveal Time (Optional)
                  </label>
                  <input
                    type="datetime-local"
                    value={scheduledRevealAt}
                    onChange={(e) => setScheduledRevealAt(e.target.value)}
                    className="w-full px-3 py-2 border border-cream-300 bg-white rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-softpink-300"
                  />
                  <p className="text-[11px] text-stone-400 mt-1">
                    Leave empty to deliver immediately, or pick a future date & time for {partnerUser.displayName} to open.
                  </p>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsComposeOpen(false)}
                    className="flex-1 py-2.5 border border-cream-300 rounded-xl text-sm font-medium text-stone-600 hover:bg-cream-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-softpink-400 hover:bg-rose-500 text-white rounded-xl text-sm font-semibold shadow-md flex items-center justify-center gap-2 transition-colors"
                  >
                    <Send className="w-4 h-4" />
                    Send Letter
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LoveNotesPage;
