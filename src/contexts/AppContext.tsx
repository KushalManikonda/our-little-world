import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  UserProfile, WishlistItem, MonthlyBudget, CalendarEvent, ActivityLog, MediaItem,
  ItemCategory, Surprise, BirthdayEntry, LoveNote, StickyNote, BusinessIdea,
  GlowUpProfile, ReelLink, SurpriseJournalEntry, MemoryRecord, ExpenseEntry
} from '@/types';
import { isNearbyCoords } from '@/services/maps/placesService';
import {
  DEMO_USER_1, DEMO_USER_2, INITIAL_WISHLIST_ITEMS, INITIAL_MONTHLY_BUDGET,
  INITIAL_CALENDAR_EVENTS, INITIAL_MEMORIES, INITIAL_ACTIVITY_LOGS
} from '@/services/storage/mockData';
import { isSupabaseConfigured } from '@/services/supabase/client';

interface AppContextType {
  currentUser: UserProfile;
  partnerUser: UserProfile;
  switchUser: (userId: string) => void;
  items: WishlistItem[];
  monthlyBudget: MonthlyBudget;
  events: CalendarEvent[];
  memories: MediaItem[];
  activities: ActivityLog[];
  isDemoMode: boolean;
  businessModuleActive: boolean;
  toggleBusinessModule: () => void;
  
  // Wishlist CRUD
  addItem: (item: Partial<WishlistItem>) => WishlistItem;
  updateItem: (id: string, updates: Partial<WishlistItem>) => void;
  deleteItem: (id: string) => void;
  archiveItem: (id: string) => void;
  restoreItem: (id: string) => void;
  updateRating: (itemId: string, ratings: { desire: number; urgency: number; excitement: number }) => void;
  updateItemBudget: (itemId: string, budget: Partial<WishlistItem['budget']>) => void;
  toggleDishTried: (itemId: string, dishId: string) => void;
  toggleSubtask: (itemId: string, subtaskId: string) => void;
  
  // Media & Rich Multimedia Memories
  addMedia: (media: Omit<MediaItem, 'id' | 'createdAt'>) => MediaItem;
  deleteMedia: (mediaId: string) => void;
  memoryRecords: MemoryRecord[];
  addMemoryRecord: (record: Omit<MemoryRecord, 'id' | 'createdAt' | 'updatedAt'>) => MemoryRecord;
  updateMemoryRecord: (id: string, updates: Partial<MemoryRecord>) => void;
  deleteMemoryRecord: (id: string) => void;

  // Expenditure Tracking
  expenses: ExpenseEntry[];
  addExpense: (expense: Omit<ExpenseEntry, 'id' | 'createdAt' | 'updatedAt' | 'amount'>) => ExpenseEntry;
  updateExpense: (id: string, updates: Partial<ExpenseEntry>) => void;
  deleteExpense: (id: string) => void;

  // Quick Map Place & Deduplication
  findDuplicatePlace: (name: string, googlePlaceId?: string, lat?: number, lng?: number) => WishlistItem | undefined;
  addQuickPlace: (place: {
    title: string;
    lat: number;
    lng: number;
    formattedAddress?: string;
    googlePlaceId?: string;
    category?: ItemCategory;
  }) => WishlistItem;

  // Backup / Export
  exportWorkspaceBackup: () => string;
  
  // Calendar
  addEvent: (event: Omit<CalendarEvent, 'id' | 'createdAt'>) => CalendarEvent;
  updateEvent: (id: string, updates: Partial<CalendarEvent>) => void;
  deleteEvent: (id: string) => void;
  
  // Budget
  updateMonthlyBudget: (updates: Partial<MonthlyBudget>) => void;

  // Surprises (owner-private - filtered by currentUser)
  surprises: Surprise[];
  addSurprise: (surprise: Omit<Surprise, 'id' | 'createdAt' | 'updatedAt' | 'isRevealed'>) => Surprise;
  updateSurprise: (id: string, updates: Partial<Surprise>) => void;
  deleteSurprise: (id: string) => void;
  revealSurprise: (id: string) => void;
  surpriseJournal: SurpriseJournalEntry[];
  addJournalEntry: (entry: Omit<SurpriseJournalEntry, 'id' | 'createdAt'>) => void;

  // Birthday Diaries
  birthdayEntries: BirthdayEntry[];
  addBirthdayEntry: (entry: Omit<BirthdayEntry, 'id' | 'createdAt' | 'updatedAt'>) => BirthdayEntry;
  updateBirthdayEntry: (id: string, updates: Partial<BirthdayEntry>) => void;
  deleteBirthdayEntry: (id: string) => void;

  // Love Notes
  loveNotes: LoveNote[];
  addLoveNote: (note: Omit<LoveNote, 'id' | 'createdAt' | 'updatedAt' | 'isRead' | 'isRevealed'>) => LoveNote;
  updateLoveNote: (id: string, updates: Partial<LoveNote>) => void;
  deleteLoveNote: (id: string) => void;
  markNoteRead: (id: string) => void;
  toggleNoteFavourite: (id: string) => void;
  archiveLoveNote: (id: string) => void;

  // Sticky Notes Board
  stickyNotes: StickyNote[];
  addStickyNote: (note: Omit<StickyNote, 'id' | 'createdAt' | 'updatedAt'>) => StickyNote;
  updateStickyNote: (id: string, updates: Partial<StickyNote>) => void;
  deleteStickyNote: (id: string) => void;
  
  // Business Corner
  businessIdeas: BusinessIdea[];
  addBusinessIdea: (idea: Omit<BusinessIdea, 'id' | 'createdAt' | 'updatedAt'>) => BusinessIdea;
  updateBusinessIdea: (id: string, updates: Partial<BusinessIdea>) => void;
  deleteBusinessIdea: (id: string) => void;

  // Glow-Up Journey
  glowUpProfiles: Record<string, GlowUpProfile>;
  updateGlowUp: (userId: string, updates: Partial<GlowUpProfile>) => void;
  
  // Reel Links
  reelLinks: ReelLink[];
  addReelLink: (reel: Omit<ReelLink, 'id' | 'createdAt'>) => ReelLink | null;
  deleteReelLink: (id: string) => void;
  getReelLinksForItem: (itemId: string) => ReelLink[];
  getReelLinksForEvent: (eventId: string) => ReelLink[];
}

const AppContext = createContext<AppContextType | undefined>(undefined);
const LOCAL_STORAGE_KEY_PREFIX = 'our_little_world_';

function getStored<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(LOCAL_STORAGE_KEY_PREFIX + key);
    return item ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
}

function setStored<T>(key: string, value: T): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY_PREFIX + key, JSON.stringify(value));
  } catch (err) {
    console.error('Failed to save to local storage', err);
  }
}

const MAX_REELS_PER_ITEM = 10;

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<UserProfile>(() => getStored('current_user', DEMO_USER_1));
  const partnerUser = currentUser.id === DEMO_USER_1.id ? DEMO_USER_2 : DEMO_USER_1;
  const isDemoMode = !isSupabaseConfigured;

  const [items, setItems] = useState<WishlistItem[]>(() => getStored('items', INITIAL_WISHLIST_ITEMS));
  const [monthlyBudget, setMonthlyBudget] = useState<MonthlyBudget>(() => getStored('monthly_budget', INITIAL_MONTHLY_BUDGET));
  const [events, setEvents] = useState<CalendarEvent[]>(() => getStored('events', INITIAL_CALENDAR_EVENTS));
  const [memories, setMemories] = useState<MediaItem[]>(() => getStored('memories', INITIAL_MEMORIES));
  const [activities, setActivities] = useState<ActivityLog[]>(() => getStored('activities', INITIAL_ACTIVITY_LOGS));
  const [businessModuleActive, setBusinessModuleActive] = useState<boolean>(() => getStored('business_active', false));

  // New Phase 2 state
  const [allSurprises, setAllSurprises] = useState<Surprise[]>(() => getStored('surprises', []));
  const [surpriseJournal, setSurpriseJournal] = useState<SurpriseJournalEntry[]>(() => getStored('surprise_journal', []));
  const [birthdayEntries, setBirthdayEntries] = useState<BirthdayEntry[]>(() => getStored('birthday_entries', []));
  const [loveNotes, setLoveNotes] = useState<LoveNote[]>(() => getStored('love_notes', []));
  const [stickyNotes, setStickyNotes] = useState<StickyNote[]>(() => getStored('sticky_notes', []));
  const [businessIdeas, setBusinessIdeas] = useState<BusinessIdea[]>(() => getStored('business_ideas', []));
  const [glowUpProfiles, setGlowUpProfiles] = useState<Record<string, GlowUpProfile>>(() => getStored('glow_up', {}));
  const [reelLinks, setReelLinks] = useState<ReelLink[]>(() => getStored('reel_links', []));
  const [memoryRecords, setMemoryRecords] = useState<MemoryRecord[]>(() =>
    getStored<MemoryRecord[]>(
      'memory_records',
      INITIAL_MEMORIES.filter((m) => m.type === 'memory').map((m) => ({
        id: m.id,
        workspaceId: m.workspaceId,
        title: m.title || undefined,
        caption: m.caption,
        experienceDate: m.experienceDate || m.createdAt.split('T')[0],
        location: m.location,
        linkedItemId: m.itemId,
        attachments: [
          {
            id: `att-${m.id}`,
            storagePath: m.storagePath,
            url: m.url,
            fileName: m.fileName,
            mimeType: m.mimeType || 'image/jpeg',
            mediaKind: m.mediaKind || 'image',
            displayOrder: 0,
          },
        ],
        uploadedBy: m.uploadedBy,
        createdAt: m.createdAt,
        updatedAt: m.createdAt,
      }))
    )
  );
  const [expenses, setExpenses] = useState<ExpenseEntry[]>(() => getStored('expenses', []));

  // Filter surprises: each user only sees their OWN surprises
  // (This is frontend enforcement; backend RLS enforces this at DB level)
  const surprises = allSurprises.filter(s => s.createdBy === currentUser.id);

  // Persist to localStorage
  useEffect(() => setStored('current_user', currentUser), [currentUser]);
  useEffect(() => setStored('items', items), [items]);
  useEffect(() => setStored('monthly_budget', monthlyBudget), [monthlyBudget]);
  useEffect(() => setStored('events', events), [events]);
  useEffect(() => setStored('memories', memories), [memories]);
  useEffect(() => setStored('activities', activities), [activities]);
  useEffect(() => setStored('business_active', businessModuleActive), [businessModuleActive]);
  useEffect(() => setStored('surprises', allSurprises), [allSurprises]);
  useEffect(() => setStored('surprise_journal', surpriseJournal), [surpriseJournal]);
  useEffect(() => setStored('birthday_entries', birthdayEntries), [birthdayEntries]);
  useEffect(() => setStored('love_notes', loveNotes), [loveNotes]);
  useEffect(() => setStored('sticky_notes', stickyNotes), [stickyNotes]);
  useEffect(() => setStored('business_ideas', businessIdeas), [businessIdeas]);
  useEffect(() => setStored('glow_up', glowUpProfiles), [glowUpProfiles]);
  useEffect(() => setStored('reel_links', reelLinks), [reelLinks]);
  useEffect(() => setStored('memory_records', memoryRecords), [memoryRecords]);
  useEffect(() => setStored('expenses', expenses), [expenses]);

  const switchUser = (userId: string) => {
    setCurrentUser(userId === DEMO_USER_1.id ? DEMO_USER_1 : DEMO_USER_2);
  };

  const toggleBusinessModule = () => setBusinessModuleActive(prev => !prev);

  const logActivity = (
    action: string,
    entityType: ActivityLog['entityType'],
    entityId?: string,
    metadata?: Record<string, unknown>
  ) => {
    const newLog: ActivityLog = {
      id: 'act-' + Date.now(),
      workspaceId: 'ws-default',
      userId: currentUser.id,
      userName: currentUser.displayName,
      userAvatar: currentUser.avatarUrl,
      action, entityType, entityId, metadata,
      createdAt: new Date().toISOString()
    };
    setActivities(prev => [newLog, ...prev]);
  };

  // ========== WISHLIST ==========
  const addItem = (newItemData: Partial<WishlistItem>): WishlistItem => {
    const id = 'item-' + Date.now();
    const item: WishlistItem = {
      id, workspaceId: 'ws-default',
      category: newItemData.category || 'food',
      title: newItemData.title || 'Untitled Wish',
      description: newItemData.description || '',
      locationName: newItemData.locationName || '',
      address: newItemData.address || '',
      mapUrl: newItemData.mapUrl || '',
      websiteUrl: newItemData.websiteUrl || '',
      socialUrl: newItemData.socialUrl || '',
      status: newItemData.status || 'active',
      plannedDate: newItemData.plannedDate,
      deadlineDate: newItemData.deadlineDate,
      manualPriority: newItemData.manualPriority,
      lat: newItemData.lat,
      lng: newItemData.lng,
      isArchived: false,
      createdBy: currentUser.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      coverImageUrl: newItemData.coverImageUrl || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
      foodDetails: newItemData.foodDetails,
      dessertDetails: newItemData.dessertDetails,
      shoppingDetails: newItemData.shoppingDetails,
      todoDetails: newItemData.todoDetails,
      travelDetails: newItemData.travelDetails,
      ratings: newItemData.ratings || {
        [currentUser.id]: { userId: currentUser.id, desire: 5, urgency: 3, excitement: 5 }
      },
      budget: newItemData.budget || {
        user1Estimated: 0, user2Estimated: 0, combinedEstimated: 0,
        user1Actual: 0, user2Actual: 0, combinedActual: 0, currency: 'INR'
      },
      referenceCount: 0, memoryCount: 0
    };
    setItems(prev => [item, ...prev]);
    logActivity(`added a new ${getCategoryLabel(item.category)}`, 'item', item.id, { title: item.title, category: item.category });
    return item;
  };

  const updateItem = (id: string, updates: Partial<WishlistItem>) => {
    setItems(prev => prev.map(item => item.id === id ? { ...item, ...updates, updatedAt: new Date().toISOString() } : item));
  };

  const deleteItem = (id: string) => {
    const item = items.find(i => i.id === id);
    setItems(prev => prev.filter(i => i.id !== id));
    setMemories(prev => prev.filter(m => m.itemId !== id));
    logActivity('deleted', 'item', id, { title: item?.title || 'an item' });
  };

  const archiveItem = (id: string) => {
    setItems(prev => prev.map(item => item.id === id ? { ...item, isArchived: true, status: 'archived', updatedAt: new Date().toISOString() } : item));
    logActivity('archived', 'item', id);
  };

  const restoreItem = (id: string) => {
    setItems(prev => prev.map(item => item.id === id ? { ...item, isArchived: false, status: 'active', updatedAt: new Date().toISOString() } : item));
    logActivity('restored', 'item', id);
  };

  const updateRating = (itemId: string, ratings: { desire: number; urgency: number; excitement: number }) => {
    setItems(prev => prev.map(item => {
      if (item.id === itemId) {
        const updatedRatings = { ...item.ratings, [currentUser.id]: { userId: currentUser.id, ...ratings, updatedAt: new Date().toISOString() } };
        return { ...item, ratings: updatedRatings, updatedAt: new Date().toISOString() };
      }
      return item;
    }));
    const targetItem = items.find(i => i.id === itemId);
    logActivity(`updated rating for`, 'rating', itemId, { title: targetItem?.title });
  };

  const updateItemBudget = (itemId: string, budgetUpdates: Partial<WishlistItem['budget']>) => {
    setItems(prev => prev.map(item => {
      if (item.id === itemId) {
        const next = { ...item.budget, ...budgetUpdates };
        next.combinedEstimated = (next.user1Estimated || 0) + (next.user2Estimated || 0);
        next.combinedActual = (next.user1Actual || 0) + (next.user2Actual || 0);
        return { ...item, budget: next, updatedAt: new Date().toISOString() };
      }
      return item;
    }));
    logActivity('updated expenses for', 'budget', itemId);
  };

  const toggleDishTried = (itemId: string, dishId: string) => {
    setItems(prev => prev.map(item => {
      if (item.id === itemId && item.foodDetails) {
        const updatedDishes = item.foodDetails.mustTryDishes.map(d => d.id === dishId ? { ...d, tried: !d.tried } : d);
        return { ...item, foodDetails: { ...item.foodDetails, mustTryDishes: updatedDishes }, updatedAt: new Date().toISOString() };
      }
      return item;
    }));
  };

  const toggleSubtask = (itemId: string, subtaskId: string) => {
    setItems(prev => prev.map(item => {
      if (item.id === itemId && item.todoDetails) {
        const updatedTasks = item.todoDetails.subtasks.map(st => st.id === subtaskId ? { ...st, done: !st.done } : st);
        return { ...item, todoDetails: { ...item.todoDetails, subtasks: updatedTasks }, updatedAt: new Date().toISOString() };
      }
      return item;
    }));
  };

  // ========== MEDIA ==========
  const addMedia = (mediaData: Omit<MediaItem, 'id' | 'createdAt'>): MediaItem => {
    const newMedia: MediaItem = { ...mediaData, id: 'media-' + Date.now(), createdAt: new Date().toISOString() };
    setMemories(prev => [newMedia, ...prev]);
    if (newMedia.itemId) {
      setItems(prev => prev.map(item => {
        if (item.id === newMedia.itemId) {
          return newMedia.type === 'memory'
            ? { ...item, memoryCount: (item.memoryCount || 0) + 1 }
            : { ...item, referenceCount: (item.referenceCount || 0) + 1 };
        }
        return item;
      }));
    }
    logActivity(newMedia.type === 'memory' ? 'uploaded a memory photo' : 'added a reference', 'media', newMedia.id, { caption: newMedia.caption });
    return newMedia;
  };

  const deleteMedia = (mediaId: string) => setMemories(prev => prev.filter(m => m.id !== mediaId));

  // ========== RICH MULTIMEDIA MEMORIES ==========
  const addMemoryRecord = (recordData: Omit<MemoryRecord, 'id' | 'createdAt' | 'updatedAt'>): MemoryRecord => {
    const nowIso = new Date().toISOString();
    const record: MemoryRecord = {
      ...recordData,
      id: 'memrec-' + Date.now(),
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    setMemoryRecords(prev => [record, ...prev]);

    if (record.linkedItemId) {
      setItems(prev => prev.map(item =>
        item.id === record.linkedItemId
          ? { ...item, memoryCount: (item.memoryCount || 0) + record.attachments.length, updatedAt: nowIso }
          : item
      ));
    }

    logActivity('added a new memory', 'media', record.id, {
      title: record.title || record.caption || 'Shared Memory',
    });
    return record;
  };

  const updateMemoryRecord = (id: string, updates: Partial<MemoryRecord>) => {
    setMemoryRecords(prev => prev.map(r => (r.id === id ? { ...r, ...updates, updatedAt: new Date().toISOString() } : r)));
  };

  const deleteMemoryRecord = (id: string) => {
    setMemoryRecords(prev => prev.filter(r => r.id !== id));
  };

  // ========== EXPENDITURE TRACKING ==========
  const syncLinkedItemAndMonthlyBudget = (nextExpenses: ExpenseEntry[]) => {
    // Recompute linked item actuals from expenses cleanly without double-counting
    setItems(prev => prev.map(item => {
      const linked = nextExpenses.filter(e => e.linkedItemId === item.id);
      if (linked.length === 0) return item;
      const u1 = linked.reduce((s, e) => s + (e.user1Paid || 0), 0);
      const u2 = linked.reduce((s, e) => s + (e.user2Paid || 0), 0);
      return {
        ...item,
        budget: {
          ...item.budget,
          user1Actual: u1,
          user2Actual: u2,
          combinedActual: u1 + u2,
        },
        updatedAt: new Date().toISOString(),
      };
    }));

    // Update monthly budget actualSpending for current tracked month
    const totalMonthExpenses = nextExpenses
      .filter(e => {
        const d = new Date(e.expenseDate);
        return d.getMonth() + 1 === monthlyBudget.month && d.getFullYear() === monthlyBudget.year;
      })
      .reduce((sum, e) => sum + e.amount, 0);

    if (totalMonthExpenses > 0) {
      setMonthlyBudget(prev => ({
        ...prev,
        actualSpending: Math.max(prev.actualSpending, totalMonthExpenses),
      }));
    }
  };

  const addExpense = (expenseData: Omit<ExpenseEntry, 'id' | 'createdAt' | 'updatedAt' | 'amount'>): ExpenseEntry => {
    const nowIso = new Date().toISOString();
    const u1 = Number(expenseData.user1Paid) || 0;
    const u2 = Number(expenseData.user2Paid) || 0;
    const entry: ExpenseEntry = {
      ...expenseData,
      id: 'exp-' + Date.now(),
      user1Paid: u1,
      user2Paid: u2,
      amount: u1 + u2,
      currency: expenseData.currency || 'INR',
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    const next = [entry, ...expenses];
    setExpenses(next);
    syncLinkedItemAndMonthlyBudget(next);
    logActivity('recorded an expense', 'expense', entry.id, { title: entry.title });
    return entry;
  };

  const updateExpense = (id: string, updates: Partial<ExpenseEntry>) => {
    const next = expenses.map(e => {
      if (e.id !== id) return e;
      const u1 = updates.user1Paid !== undefined ? Number(updates.user1Paid) : e.user1Paid;
      const u2 = updates.user2Paid !== undefined ? Number(updates.user2Paid) : e.user2Paid;
      return { ...e, ...updates, user1Paid: u1, user2Paid: u2, amount: u1 + u2, updatedAt: new Date().toISOString() };
    });
    setExpenses(next);
    syncLinkedItemAndMonthlyBudget(next);
  };

  const deleteExpense = (id: string) => {
    const next = expenses.filter(e => e.id !== id);
    setExpenses(next);
    syncLinkedItemAndMonthlyBudget(next);
  };

  // ========== QUICK MAP PLACE & DEDUPLICATION ==========
  const findDuplicatePlace = (name: string, googlePlaceId?: string, lat?: number, lng?: number): WishlistItem | undefined => {
    const normalized = name.trim().toLowerCase();
    return items.find(item => {
      if (item.isArchived) return false;
      if (googlePlaceId && item.googlePlaceId && item.googlePlaceId === googlePlaceId) return true;
      if (item.title.trim().toLowerCase() === normalized) return true;
      if (typeof lat === 'number' && typeof lng === 'number' && typeof item.lat === 'number' && typeof item.lng === 'number') {
        if (isNearbyCoords(lat, lng, item.lat, item.lng) && item.title.toLowerCase().includes(normalized.slice(0, 4))) {
          return true;
        }
      }
      return false;
    });
  };

  const addQuickPlace = (place: {
    title: string;
    lat: number;
    lng: number;
    formattedAddress?: string;
    googlePlaceId?: string;
    category?: ItemCategory;
  }): WishlistItem => {
    const nowIso = new Date().toISOString();
    const newItem: WishlistItem = {
      id: 'item-' + Date.now(),
      workspaceId: 'ws-default',
      category: place.category || 'unclassified',
      title: place.title.trim(),
      description: '',
      locationName: place.formattedAddress || place.title.trim(),
      address: place.formattedAddress || '',
      formattedAddress: place.formattedAddress,
      googlePlaceId: place.googlePlaceId,
      lat: place.lat,
      lng: place.lng,
      status: 'active',
      isArchived: false,
      createdBy: currentUser.id,
      createdAt: nowIso,
      updatedAt: nowIso,
      ratings: {},
      budget: {
        user1Estimated: 0,
        user2Estimated: 0,
        combinedEstimated: 0,
        user1Actual: 0,
        user2Actual: 0,
        combinedActual: 0,
        currency: 'INR',
      },
      referenceCount: 0,
      memoryCount: 0,
    };
    setItems(prev => [newItem, ...prev]);
    logActivity('pinned a new place on World Map', 'place', newItem.id, { title: newItem.title });
    return newItem;
  };

  // ========== WORKSPACE BACKUP EXPORT ==========
  const exportWorkspaceBackup = (): string => {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        version: '3.0',
        items,
        monthlyBudget,
        events,
        memories,
        memoryRecords,
        expenses,
        birthdayEntries,
        stickyNotes,
        businessIdeas,
        reelLinks,
      },
      null,
      2
    );
  };

  // ========== CALENDAR ==========
  const addEvent = (eventData: Omit<CalendarEvent, 'id' | 'createdAt'>): CalendarEvent => {
    const newEvent: CalendarEvent = { ...eventData, id: 'evt-' + Date.now(), createdAt: new Date().toISOString() };
    setEvents(prev => [...prev, newEvent]);
    logActivity('scheduled an event', 'calendar', newEvent.id, { title: newEvent.title });
    return newEvent;
  };

  const updateEvent = (id: string, updates: Partial<CalendarEvent>) => setEvents(prev => prev.map(e => e.id === id ? { ...e, ...updates } : e));
  const deleteEvent = (id: string) => setEvents(prev => prev.filter(e => e.id !== id));
  const updateMonthlyBudget = (updates: Partial<MonthlyBudget>) => {
    setMonthlyBudget(prev => ({ ...prev, ...updates }));
    logActivity('updated monthly budget', 'budget');
  };

  // ========== SURPRISES (owner-private) ==========
  const addSurprise = (surpriseData: Omit<Surprise, 'id' | 'createdAt' | 'updatedAt' | 'isRevealed'>): Surprise => {
    const newSurprise: Surprise = {
      ...surpriseData,
      id: 'sur-' + Date.now(),
      isRevealed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setAllSurprises(prev => [newSurprise, ...prev]);
    return newSurprise;
  };

  const updateSurprise = (id: string, updates: Partial<Surprise>) => {
    setAllSurprises(prev => prev.map(s => s.id === id && s.createdBy === currentUser.id ? { ...s, ...updates, updatedAt: new Date().toISOString() } : s));
  };

  const deleteSurprise = (id: string) => {
    setAllSurprises(prev => prev.filter(s => !(s.id === id && s.createdBy === currentUser.id)));
  };

  const revealSurprise = (id: string) => {
    setAllSurprises(prev => prev.map(s => s.id === id && s.createdBy === currentUser.id ? { ...s, isRevealed: true, status: 'revealed', revealedAt: new Date().toISOString(), updatedAt: new Date().toISOString() } : s));
  };

  const addJournalEntry = (entry: Omit<SurpriseJournalEntry, 'id' | 'createdAt'>) => {
    const newEntry: SurpriseJournalEntry = { ...entry, id: 'jrn-' + Date.now(), createdAt: new Date().toISOString() };
    setSurpriseJournal(prev => [newEntry, ...prev]);
  };

  // ========== BIRTHDAY DIARIES ==========
  const addBirthdayEntry = (entryData: Omit<BirthdayEntry, 'id' | 'createdAt' | 'updatedAt'>): BirthdayEntry => {
    const entry: BirthdayEntry = { ...entryData, id: 'bday-' + Date.now(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    setBirthdayEntries(prev => [entry, ...prev]);
    logActivity('added a birthday diary entry', 'birthday', entry.id);
    return entry;
  };
  const updateBirthdayEntry = (id: string, updates: Partial<BirthdayEntry>) => setBirthdayEntries(prev => prev.map(e => e.id === id ? { ...e, ...updates, updatedAt: new Date().toISOString() } : e));
  const deleteBirthdayEntry = (id: string) => setBirthdayEntries(prev => prev.filter(e => e.id !== id));

  // ========== LOVE NOTES ==========
  const addLoveNote = (noteData: Omit<LoveNote, 'id' | 'createdAt' | 'updatedAt' | 'isRead' | 'isRevealed'>): LoveNote => {
    const note: LoveNote = { ...noteData, id: 'note-' + Date.now(), isRead: false, isRevealed: !noteData.scheduledRevealAt, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    setLoveNotes(prev => [note, ...prev]);
    logActivity('wrote a love note', 'love_note', note.id);
    return note;
  };
  const updateLoveNote = (id: string, updates: Partial<LoveNote>) => setLoveNotes(prev => prev.map(n => n.id === id ? { ...n, ...updates, updatedAt: new Date().toISOString() } : n));
  const deleteLoveNote = (id: string) => setLoveNotes(prev => prev.filter(n => n.id !== id));
  const markNoteRead = (id: string) => setLoveNotes(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  const toggleNoteFavourite = (id: string) => setLoveNotes(prev => prev.map(n => n.id === id ? { ...n, isFavourited: !n.isFavourited } : n));
  const archiveLoveNote = (id: string) => setLoveNotes(prev => prev.map(n => n.id === id ? { ...n, isArchived: true } : n));

  // ========== STICKY NOTES ==========
  const addStickyNote = (noteData: Omit<StickyNote, 'id' | 'createdAt' | 'updatedAt'>): StickyNote => {
    const note: StickyNote = { ...noteData, id: 'stk-' + Date.now(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    setStickyNotes(prev => [note, ...prev]);
    return note;
  };
  const updateStickyNote = (id: string, updates: Partial<StickyNote>) => setStickyNotes(prev => prev.map(n => n.id === id ? { ...n, ...updates, updatedAt: new Date().toISOString() } : n));
  const deleteStickyNote = (id: string) => setStickyNotes(prev => prev.filter(n => n.id !== id));

  // ========== BUSINESS CORNER ==========
  const addBusinessIdea = (ideaData: Omit<BusinessIdea, 'id' | 'createdAt' | 'updatedAt'>): BusinessIdea => {
    const idea: BusinessIdea = { ...ideaData, id: 'biz-' + Date.now(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    setBusinessIdeas(prev => [idea, ...prev]);
    return idea;
  };
  const updateBusinessIdea = (id: string, updates: Partial<BusinessIdea>) => setBusinessIdeas(prev => prev.map(i => i.id === id ? { ...i, ...updates, updatedAt: new Date().toISOString() } : i));
  const deleteBusinessIdea = (id: string) => setBusinessIdeas(prev => prev.filter(i => i.id !== id));

  // ========== GLOW-UP ==========
  const updateGlowUp = (userId: string, updates: Partial<GlowUpProfile>) => {
    setGlowUpProfiles(prev => ({ ...prev, [userId]: { ...prev[userId], ...updates, userId } as GlowUpProfile }));
  };

  // ========== REELS (max 10 per item/event) ==========
  const addReelLink = (reelData: Omit<ReelLink, 'id' | 'createdAt'>): ReelLink | null => {
    if (reelData.linkedItemId) {
      const existing = reelLinks.filter(r => r.linkedItemId === reelData.linkedItemId);
      if (existing.length >= MAX_REELS_PER_ITEM) return null; // enforce limit
    }
    if (reelData.linkedEventId) {
      const existing = reelLinks.filter(r => r.linkedEventId === reelData.linkedEventId);
      if (existing.length >= MAX_REELS_PER_ITEM) return null;
    }
    const reel: ReelLink = { ...reelData, id: 'reel-' + Date.now(), createdAt: new Date().toISOString() };
    setReelLinks(prev => [reel, ...prev]);
    return reel;
  };
  const deleteReelLink = (id: string) => setReelLinks(prev => prev.filter(r => r.id !== id));
  const getReelLinksForItem = (itemId: string) => reelLinks.filter(r => r.linkedItemId === itemId);
  const getReelLinksForEvent = (eventId: string) => reelLinks.filter(r => r.linkedEventId === eventId);

  return (
    <AppContext.Provider value={{
      currentUser, partnerUser, switchUser,
      items, monthlyBudget, events, memories, activities,
      isDemoMode, businessModuleActive, toggleBusinessModule,
      addItem, updateItem, deleteItem, archiveItem, restoreItem,
      updateRating, updateItemBudget, toggleDishTried, toggleSubtask,
      addMedia, deleteMedia,
      memoryRecords, addMemoryRecord, updateMemoryRecord, deleteMemoryRecord,
      expenses, addExpense, updateExpense, deleteExpense,
      findDuplicatePlace, addQuickPlace,
      exportWorkspaceBackup,
      addEvent, updateEvent, deleteEvent,
      updateMonthlyBudget,
      surprises, addSurprise, updateSurprise, deleteSurprise, revealSurprise,
      surpriseJournal, addJournalEntry,
      birthdayEntries, addBirthdayEntry, updateBirthdayEntry, deleteBirthdayEntry,
      loveNotes, addLoveNote, updateLoveNote, deleteLoveNote, markNoteRead, toggleNoteFavourite, archiveLoveNote,
      stickyNotes, addStickyNote, updateStickyNote, deleteStickyNote,
      businessIdeas, addBusinessIdea, updateBusinessIdea, deleteBusinessIdea,
      glowUpProfiles, updateGlowUp,
      reelLinks, addReelLink, deleteReelLink, getReelLinksForItem, getReelLinksForEvent,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};

function getCategoryLabel(category: ItemCategory): string {
  switch (category) {
    case 'food': return 'Little Date Spot';
    case 'dessert': return 'Heavenly Bliss';
    case 'shopping': return 'Little Treasure';
    case 'todo': return 'Our Adventure';
    case 'travel': return 'Faraway Dream';
    case 'unclassified': return 'Map Place';
    default: return 'Wishlist Item';
  }
}
