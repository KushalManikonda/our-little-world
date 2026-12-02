import React, { useState } from 'react';
import { X, Wallet, Receipt } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { ItemCategory, CATEGORY_DISPLAY_NAMES } from '@/types';

interface AddExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultLinkedItemId?: string;
}

export const AddExpenseModal: React.FC<AddExpenseModalProps> = ({
  isOpen,
  onClose,
  defaultLinkedItemId,
}) => {
  const { items, memoryRecords, events, addExpense, currentUser, partnerUser } = useApp();

  const [title, setTitle] = useState('');
  const [user1Paid, setUser1Paid] = useState('');
  const [user2Paid, setUser2Paid] = useState('');
  const [currency, setCurrency] = useState('INR');
  const [expenseDate, setExpenseDate] = useState(new Date().toISOString().split('T')[0]);
  const [category, setCategory] = useState<ItemCategory | 'other'>('food');
  const [linkedItemId, setLinkedItemId] = useState(defaultLinkedItemId || '');
  const [linkedMemoryId, setLinkedMemoryId] = useState('');
  const [linkedEventId, setLinkedEventId] = useState('');
  const [receiptUrl, setReceiptUrl] = useState('');
  const [description, setDescription] = useState('');

  if (!isOpen) return null;

  const combined = (Number(user1Paid) || 0) + (Number(user2Paid) || 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || combined <= 0) return;

    const u1 = Number(user1Paid) || 0;
    const u2 = Number(user2Paid) || 0;

    addExpense({
      workspaceId: 'ws-default',
      title: title.trim(),
      currency,
      user1Paid: u1,
      user2Paid: u2,
      paidBy: u1 > 0 && u2 > 0 ? 'split' : u1 > 0 ? 'user1' : 'user2',
      expenseDate,
      category,
      linkedItemId: linkedItemId || undefined,
      linkedMemoryId: linkedMemoryId || undefined,
      linkedEventId: linkedEventId || undefined,
      receiptUrl: receiptUrl.trim() || undefined,
      description: description.trim() || undefined,
      createdBy: currentUser.id,
    });

    setTitle('');
    setUser1Paid('');
    setUser2Paid('');
    setReceiptUrl('');
    setDescription('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-xs overflow-y-auto">
      <div className="bg-[#FFF9F0] border border-[#EFE2D4] rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden my-auto">
        <div className="px-6 py-4 bg-gradient-to-r from-mint-100 to-babyblue-100 border-b border-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-white flex items-center justify-center text-plum-700 shadow-2xs">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif font-bold text-xl text-plum-700">Record Actual Expense</h2>
              <p className="text-xs text-stone-600">Track individual contributions & combined total</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full bg-white/70 hover:bg-white text-stone-600">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1">Expense Title *</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Dinner at Cafe L'Amour"
              className="w-full text-xs bg-white border border-[#EFE2D4] rounded-xl px-3 py-2.5"
            />
          </div>

          <div className="bg-white rounded-2xl border border-[#EFE2D4] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-plum-700">Who Paid How Much?</span>
              <span className="text-xs font-bold text-plum-700 bg-mint-100 px-2.5 py-0.5 rounded-full">
                Combined: {currency} {combined.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-stone-500 mb-1">
                  {currentUser.id === 'usr_partner_1' ? currentUser.displayName : partnerUser.displayName} Paid
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={user1Paid}
                  onChange={(e) => setUser1Paid(e.target.value)}
                  placeholder="0"
                  className="w-full text-xs bg-[#FFF9F0] border border-[#EFE2D4] rounded-xl px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-stone-500 mb-1">
                  {currentUser.id === 'usr_partner_2' ? currentUser.displayName : partnerUser.displayName} Paid
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={user2Paid}
                  onChange={(e) => setUser2Paid(e.target.value)}
                  placeholder="0"
                  className="w-full text-xs bg-[#FFF9F0] border border-[#EFE2D4] rounded-xl px-3 py-2"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Date</label>
              <input
                type="date"
                value={expenseDate}
                onChange={(e) => setExpenseDate(e.target.value)}
                className="w-full text-xs bg-white border border-[#EFE2D4] rounded-xl px-2.5 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as typeof category)}
                className="w-full text-xs bg-white border border-[#EFE2D4] rounded-xl px-2.5 py-2"
              >
                {(['food', 'dessert', 'shopping', 'todo', 'travel'] as const).map((c) => (
                  <option key={c} value={c}>{CATEGORY_DISPLAY_NAMES[c]}</option>
                ))}
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Currency</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full text-xs bg-white border border-[#EFE2D4] rounded-xl px-2.5 py-2"
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[11px] font-semibold text-stone-500 mb-1">Wishlist Item</label>
              <select
                value={linkedItemId}
                onChange={(e) => setLinkedItemId(e.target.value)}
                className="w-full text-xs bg-white border border-[#EFE2D4] rounded-xl px-2 py-2"
              >
                <option value="">None</option>
                {items.filter((i) => !i.isArchived).map((i) => (
                  <option key={i.id} value={i.id}>{i.title}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-stone-500 mb-1">Memory</label>
              <select
                value={linkedMemoryId}
                onChange={(e) => setLinkedMemoryId(e.target.value)}
                className="w-full text-xs bg-white border border-[#EFE2D4] rounded-xl px-2 py-2"
              >
                <option value="">None</option>
                {memoryRecords.map((m) => (
                  <option key={m.id} value={m.id}>{m.title || m.experienceDate}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-stone-500 mb-1">Calendar Event</label>
              <select
                value={linkedEventId}
                onChange={(e) => setLinkedEventId(e.target.value)}
                className="w-full text-xs bg-white border border-[#EFE2D4] rounded-xl px-2 py-2"
              >
                <option value="">None</option>
                {events.map((ev) => (
                  <option key={ev.id} value={ev.id}>{ev.title}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1 flex items-center gap-1">
              <Receipt className="w-3.5 h-3.5" /> Receipt Photo URL (Optional)
            </label>
            <input
              type="url"
              value={receiptUrl}
              onChange={(e) => setReceiptUrl(e.target.value)}
              placeholder="https://..."
              className="w-full text-xs bg-white border border-[#EFE2D4] rounded-xl px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1">Notes (Optional)</label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Any details about this spend..."
              className="w-full text-xs bg-white border border-[#EFE2D4] rounded-xl px-3 py-2"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-xs font-semibold text-stone-600">
              Cancel
            </button>
            <button
              type="submit"
              disabled={combined <= 0}
              className="px-5 py-2.5 bg-plum-700 hover:bg-plum-800 disabled:opacity-40 text-white text-xs font-semibold rounded-2xl shadow-md"
            >
              Save Expense
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
