import React, { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, RotateCcw, StickyNote } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { StickyNote as StickyNoteType } from '@/types';

const NOTE_COLORS = [
  { bg: '#FFF9C4', text: '#5D4037' },
  { bg: '#FCE4EC', text: '#AD1457' },
  { bg: '#E3F2FD', text: '#1565C0' },
  { bg: '#E8F5E9', text: '#2E7D32' },
  { bg: '#EDE7F6', text: '#4527A0' },
  { bg: '#FFF3E0', text: '#E65100' },
  { bg: '#F3E5F5', text: '#6A1B9A' },
  { bg: '#E0F7FA', text: '#00695C' },
];

interface DraggableNoteProps {
  note: StickyNoteType;
  onUpdate: (id: string, updates: Partial<StickyNoteType>) => void;
  onDelete: (id: string) => void;
  onBringToFront: (id: string) => void;
  zIndex: number;
  trashRef: React.RefObject<HTMLDivElement | null>;
}

const DraggableNote: React.FC<DraggableNoteProps> = ({
  note, onUpdate, onDelete, onBringToFront, zIndex, trashRef,
}) => {
  const [editing, setEditing] = useState(false);
  const [localContent, setLocalContent] = useState(note.content);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [nearTrash, setNearTrash] = useState(false);

  useEffect(() => { setLocalContent(note.content); }, [note.content]);

  const handleContentChange = (val: string) => {
    setLocalContent(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      onUpdate(note.id, { content: val });
    }, 500);
  };

  const isNearTrash = (x: number, y: number) => {
    if (!trashRef.current) return false;
    const rect = trashRef.current.getBoundingClientRect();
    return x > rect.left - 60 && x < rect.right + 60 && y > rect.top - 60 && y < rect.bottom + 60;
  };

  return (
    <motion.div
      drag
      dragMomentum={false}
      initial={{ x: note.x, y: note.y, rotate: note.rotation, scale: 0.8, opacity: 0 }}
      animate={{ x: note.x, y: note.y, rotate: nearTrash ? 0 : note.rotation, scale: nearTrash ? 0.85 : 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0, rotate: 15, transition: { duration: 0.3 } }}
      onDragStart={() => onBringToFront(note.id)}
      onDrag={(_, info) => {
        const near = isNearTrash(info.point.x, info.point.y);
        setNearTrash(near);
      }}
      onDragEnd={(_, info) => {
        const near = isNearTrash(info.point.x, info.point.y);
        if (near) {
          onDelete(note.id);
        } else {
          onUpdate(note.id, { x: note.x + info.offset.x, y: note.y + info.offset.y });
          setNearTrash(false);
        }
      }}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        zIndex,
        width: 200,
        backgroundColor: nearTrash ? '#fee2e2' : note.color,
        cursor: 'grab',
        touchAction: 'none',
      }}
      className={`rounded-sm shadow-md p-3 select-none transition-shadow ${nearTrash ? 'shadow-red-400/50 shadow-lg' : 'shadow-stone-400/30'}`}
      onClick={() => onBringToFront(note.id)}
      whileDrag={{ cursor: 'grabbing', scale: 1.05, boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}
    >
      {/* Pin decoration */}
      <div
        className="w-3 h-3 rounded-full absolute -top-1.5 left-1/2 -translate-x-1/2 shadow-sm border border-white/50"
        style={{ backgroundColor: note.color === '#FFF9C4' ? '#f59e0b' : '#94a3b8' }}
      />

      {editing ? (
        <textarea
          ref={textareaRef}
          value={localContent}
          onChange={(e) => handleContentChange(e.target.value)}
          onBlur={() => setEditing(false)}
          autoFocus
          className="w-full h-28 bg-transparent resize-none focus:outline-none text-sm leading-relaxed font-handwriting"
          style={{ color: note.textColor, fontFamily: "'Kalam', cursive" }}
          onClick={(e) => e.stopPropagation()}
        />
      ) : (
        <p
          className="text-sm leading-relaxed min-h-[7rem] break-words cursor-text whitespace-pre-wrap"
          style={{ color: note.textColor, fontFamily: "'Kalam', cursive" }}
          onDoubleClick={(e) => { e.stopPropagation(); setEditing(true); }}
        >
          {localContent || <span className="opacity-40 italic">Double-click to write...</span>}
        </p>
      )}

      <div
        className="mt-1 text-[9px] opacity-40 text-right"
        style={{ color: note.textColor }}
      >
        {new Date(note.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
      </div>
    </motion.div>
  );
};

export const CorkboardPage: React.FC = () => {
  const { stickyNotes, addStickyNote, updateStickyNote, deleteStickyNote, currentUser } = useApp();
  const boardRef = useRef<HTMLDivElement>(null);
  const trashRef = useRef<HTMLDivElement>(null);
  const [zOrderMap, setZOrderMap] = useState<Record<string, number>>({});
  const [maxZ, setMaxZ] = useState(10);
  const [deletedStack, setDeletedStack] = useState<StickyNoteType[]>([]);
  const [trashGlow, setTrashGlow] = useState(false);

  const activenotes = stickyNotes.filter((n) => !n.isDeleted);

  const bringToFront = useCallback((id: string) => {
    setMaxZ((z) => z + 1);
    setZOrderMap((prev) => ({ ...prev, [id]: maxZ + 1 }));
  }, [maxZ]);

  const handleAdd = () => {
    const board = boardRef.current;
    if (!board) return;
    const rect = board.getBoundingClientRect();
    const x = Math.random() * (rect.width - 240) + 20;
    const y = Math.random() * (Math.min(rect.height, 600) - 240) + 60;
    const rotation = (Math.random() - 0.5) * 10;
    const colorIdx = Math.floor(Math.random() * NOTE_COLORS.length);
    const colorPair = NOTE_COLORS[colorIdx];

    addStickyNote({
      workspaceId: 'shared',
      authorId: currentUser.id,
      content: '',
      color: colorPair.bg,
      textColor: colorPair.text,
      x,
      y,
      rotation,
      isDeleted: false,
    });
  };

  const handleDelete = (id: string) => {
    const note = stickyNotes.find((n) => n.id === id);
    if (note) {
      setDeletedStack((prev) => [...prev, note]);
      setTrashGlow(true);
      setTimeout(() => setTrashGlow(false), 800);
    }
    deleteStickyNote(id);
  };

  const handleUndo = () => {
    const last = deletedStack[deletedStack.length - 1];
    if (!last) return;
    setDeletedStack((prev) => prev.slice(0, -1));
    // Re-add with same data
    addStickyNote({
      workspaceId: last.workspaceId,
      authorId: last.authorId,
      content: last.content,
      color: last.color,
      textColor: last.textColor,
      x: last.x,
      y: last.y,
      rotation: last.rotation,
      isDeleted: false,
    });
  };

  return (
    <div className="flex flex-col h-full -mx-4 sm:-mx-6 md:-mx-10 -mt-6">
      {/* Header */}
      <div className="flex items-center justify-between px-4 sm:px-6 md:px-10 py-4 bg-[#FAF8F5] border-b border-[#EBE5DC] z-20">
        <div>
          <h1 className="font-serif text-2xl font-bold text-stone-800 flex items-center gap-2">
            <StickyNote className="w-6 h-6 text-amber-500" />
            Notes Board
          </h1>
          <p className="text-sm text-stone-500 mt-0.5">Your shared corkboard — drag, drop, double-click to edit</p>
        </div>
        <div className="flex items-center gap-2">
          {deletedStack.length > 0 && (
            <button
              onClick={handleUndo}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium text-stone-600 bg-cream-200/80 hover:bg-cream-300/60 border border-cream-300 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Undo ({deletedStack.length})
            </button>
          )}
          <button
            onClick={handleAdd}
            className="flex items-center gap-2 px-4 py-2 bg-amber-400 hover:bg-amber-500 text-amber-900 font-semibold text-sm rounded-xl shadow-md transition-colors"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            Add Note
          </button>
        </div>
      </div>

      {/* Cork Board */}
      <div
        ref={boardRef}
        className="flex-1 relative overflow-hidden"
        style={{
          minHeight: 500,
          background: `
            radial-gradient(ellipse at 20% 30%, rgba(180,140,100,0.08) 0%, transparent 60%),
            radial-gradient(ellipse at 80% 70%, rgba(160,120,80,0.06) 0%, transparent 60%),
            repeating-radial-gradient(circle at 10px 10px, rgba(0,0,0,0.015) 0px, rgba(0,0,0,0.015) 1px, transparent 1px, transparent 20px),
            #c8a97e
          `,
        }}
      >
        {/* Cork texture overlay */}
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='60' height='60' filter='url(%23noise)' opacity='0.4'/%3E%3C/svg%3E")`,
          }}
        />

        {activenotes.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <div className="text-center bg-white/30 backdrop-blur-sm rounded-2xl p-8 border border-white/50">
              <div className="text-5xl mb-3">📌</div>
              <p className="font-serif text-lg text-stone-700 font-semibold">Your board is empty</p>
              <p className="text-sm text-stone-600 mt-1">Click <strong>Add Note</strong> to pin your first thought!</p>
            </div>
          </div>
        )}

        <AnimatePresence>
          {activenotes.map((note) => (
            <DraggableNote
              key={note.id}
              note={note}
              onUpdate={updateStickyNote}
              onDelete={handleDelete}
              onBringToFront={bringToFront}
              zIndex={zOrderMap[note.id] ?? 10}
              trashRef={trashRef}
            />
          ))}
        </AnimatePresence>

        {/* Trash bin */}
        <motion.div
          ref={trashRef}
          className={`absolute bottom-6 right-6 flex flex-col items-center gap-1 cursor-default select-none transition-all duration-300 ${trashGlow ? 'scale-110' : ''}`}
          animate={trashGlow ? { scale: [1, 1.2, 1], rotate: [0, -10, 10, 0] } : {}}
        >
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg border-2 transition-all duration-300 ${
              trashGlow
                ? 'bg-red-100 border-red-400 shadow-red-300/50'
                : 'bg-white/70 border-stone-300/80 shadow-stone-400/20'
            }`}
          >
            <Trash2 className={`w-6 h-6 transition-colors ${trashGlow ? 'text-red-500' : 'text-stone-500'}`} />
          </div>
          <span className="text-[10px] font-medium text-stone-600 bg-white/60 px-1.5 py-0.5 rounded">
            Drag here to delete
          </span>
        </motion.div>
      </div>
    </div>
  );
};

export default CorkboardPage;
