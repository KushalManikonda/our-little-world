// ============================================================
// EXTENDED TYPES — Our Little World Phase 2
// ============================================================

export type WishlistCategory = 'food' | 'dessert' | 'shopping' | 'todo' | 'travel';
export type ItemCategory = WishlistCategory | 'unclassified';

// Display names for categories (renamed in Phase 2)
export const CATEGORY_DISPLAY_NAMES: Record<ItemCategory, string> = {
  food: 'Little Date Spots',
  dessert: 'Heavenly Bliss',
  shopping: 'Little Treasures',
  todo: 'Our Adventures',
  travel: 'Faraway Dreams',
  unclassified: 'Map Place',
};

export type ItemStatus = 'active' | 'planned' | 'completed' | 'archived';
export type PriorityLevel = 'low' | 'medium' | 'high' | 'very_high';

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  partnerNickname?: string;
  preferredColor?: string;
  createdAt: string;
}

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  members: UserProfile[];
}

export interface ItemRating {
  userId: string;
  desire: number;
  urgency: number;
  excitement: number;
  calculatedScore?: number;
  updatedAt?: string;
}

export interface PriorityScoreDetails {
  user1Score: number | null;
  user2Score: number | null;
  combinedScore: number | null;
  classification: PriorityLevel | null;
  isComplete: boolean;
}

export interface ItemBudget {
  user1Estimated: number;
  user2Estimated: number;
  combinedEstimated: number;
  user1Actual: number;
  user2Actual: number;
  combinedActual: number;
  currency: string;
}

export interface FoodDish {
  id: string;
  name: string;
  tried: boolean;
  notes?: string;
}

export interface FoodDetails {
  cuisine?: string;
  mustTryDishes: FoodDish[];
}

export interface DessertDetails {
  dessertType?: string;
  shopName?: string;
}

export type ShoppingPurchaseStatus = 'considering' | 'want_to_buy' | 'purchased' | 'not_interested';

export interface ShoppingDetails {
  productCategory?: string;
  purchaseStatus: ShoppingPurchaseStatus;
  intendedPurchaserId?: string;
  purchasedAt?: string;
}

export interface Subtask {
  id: string;
  text: string;
  done: boolean;
}

export interface TodoDetails {
  subtasks: Subtask[];
}

export interface TravelAttraction {
  id: string;
  cityId: string;
  name: string;
  description?: string;
  location?: string;
  mapUrl?: string;
  lat?: number;
  lng?: number;
  estimatedCost: number;
  isVisited: boolean;
  notes?: string;
}

export interface TravelCity {
  id: string;
  countryItemId: string;
  name: string;
  description?: string;
  coverImageUrl?: string;
  estimatedDays: number;
  estimatedBudget: number;
  lat?: number;
  lng?: number;
  attractions: TravelAttraction[];
}

export interface TravelCountryDetails {
  countryName: string;
  preferredSeason?: string;
  estimatedDays: number;
  travelNotes?: string;
  lat?: number;
  lng?: number;
  cities: TravelCity[];
}

export interface WishlistItem {
  id: string;
  workspaceId: string;
  category: ItemCategory;
  title: string;
  description?: string;
  locationName?: string;
  address?: string;
  formattedAddress?: string;
  googlePlaceId?: string;
  mapUrl?: string;
  websiteUrl?: string;
  socialUrl?: string;
  status: ItemStatus;
  plannedDate?: string;
  deadlineDate?: string;
  manualPriority?: PriorityLevel;
  isArchived: boolean;
  completedAt?: string;
  completedBy?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  lat?: number;
  lng?: number;
  parentDestinationId?: string;
  
  foodDetails?: FoodDetails;
  dessertDetails?: DessertDetails;
  shoppingDetails?: ShoppingDetails;
  todoDetails?: TodoDetails;
  travelDetails?: TravelCountryDetails;
  
  ratings: Record<string, ItemRating>;
  budget: ItemBudget;
  
  referenceCount?: number;
  memoryCount?: number;
  coverImageUrl?: string;
  
  // Reel links
  reelLinks?: ReelLink[];
}

export type MediaKind = 'image' | 'video' | 'audio';

export interface MediaItem {
  id: string;
  workspaceId: string;
  itemId?: string;
  type: 'reference' | 'memory';
  mediaKind?: MediaKind;
  storagePath: string;
  url: string;
  thumbnailUrl?: string;
  fileName: string;
  fileSize?: number;
  mimeType?: string;
  title?: string;
  caption?: string;
  location?: string;
  associatedPeople?: string[];
  tags?: string[];
  linkedEventId?: string;
  linkedBirthdayId?: string;
  displayOrder: number;
  experienceDate?: string;
  uploadedBy: string;
  createdAt: string;
  deletedAt?: string;
}

export interface MemoryAttachment {
  id: string;
  storagePath: string;
  url: string;
  thumbnailUrl?: string;
  fileName: string;
  fileSize?: number;
  mimeType: string;
  mediaKind: MediaKind;
  displayOrder: number;
}

export interface MemoryRecord {
  id: string;
  workspaceId: string;
  title?: string;
  caption?: string;
  experienceDate: string;
  location?: string;
  associatedPeople?: string[];
  category?: ItemCategory | 'celebration' | 'everyday';
  tags?: string[];
  linkedItemId?: string;
  linkedEventId?: string;
  linkedBirthdayId?: string;
  attachments: MemoryAttachment[];
  uploadedBy: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

export interface ExpenseEntry {
  id: string;
  workspaceId: string;
  title: string;
  amount: number;
  currency: string;
  user1Paid: number;
  user2Paid: number;
  paidBy: 'user1' | 'user2' | 'split';
  expenseDate: string;
  category: ItemCategory | 'other';
  linkedMemoryId?: string;
  linkedItemId?: string;
  linkedEventId?: string;
  receiptUrl?: string;
  description?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface MonthlyBudget {
  id: string;
  workspaceId: string;
  month: number;
  year: number;
  combinedLimit: number;
  user1Limit?: number;
  user2Limit?: number;
  notes?: string;
  plannedSpending: number;
  actualSpending: number;
}

export interface CalendarEvent {
  id: string;
  workspaceId: string;
  linkedItemId?: string;
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  location?: string;
  estimatedBudget?: number;
  status: 'scheduled' | 'completed' | 'cancelled';
  createdBy: string;
  createdAt: string;
  reelLinks?: ReelLink[];
}

export interface ActivityLog {
  id: string;
  workspaceId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  action: string;
  entityType: 'item' | 'rating' | 'media' | 'budget' | 'calendar' | 'surprise' | 'love_note' | 'birthday' | 'expense' | 'place';
  entityId?: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

// ========== REEL COLLECTION ==========
export interface ReelLink {
  id: string;
  workspaceId: string;
  url: string;
  platform: 'instagram' | 'youtube' | 'tiktok' | 'other';
  title?: string;
  note?: string;
  savedBy: string;
  linkedItemId?: string;
  linkedEventId?: string;
  createdAt: string;
}

// ========== SECRET SURPRISES ==========
export type SurpriseStatus = 'planning' | 'in_progress' | 'ready' | 'revealed';

export interface SurpriseTask {
  id: string;
  text: string;
  done: boolean;
}

export interface Surprise {
  id: string;
  workspaceId: string;
  createdBy: string;        // Owner - private to this user
  targetUserId: string;     // The person the surprise is for
  title: string;
  description?: string;
  targetDate?: string;
  budget?: number;
  currency?: string;
  notes?: string;
  tasks: SurpriseTask[];
  status: SurpriseStatus;
  isRevealed: boolean;
  revealedAt?: string;
  coverImageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SurpriseJournalEntry {
  id: string;
  surpriseId: string;
  createdBy: string;
  content: string;
  imageUrl?: string;
  milestone?: string;
  createdAt: string;
}

// ========== BIRTHDAY DIARIES ==========
export interface BirthdayEntry {
  id: string;
  workspaceId: string;
  subjectUserId: string;    // Whose birthday this is
  createdBy: string;
  year: number;
  birthdayDate: string;
  title: string;
  letter?: string;
  celebrationDetails?: string;
  giftsGiven?: string;
  giftsReceived?: string;
  favoriteMoments?: string;
  photos: string[];         // URLs
  expenditure?: number;
  isPrivate: boolean;       // If true, only creator can see
  createdAt: string;
  updatedAt: string;
}

// ========== LOVE NOTES ==========
export interface LoveNote {
  id: string;
  workspaceId: string;
  authorId: string;
  title?: string;
  content: string;
  imageUrl?: string;
  isRead: boolean;
  isFavourited: boolean;
  isArchived: boolean;
  scheduledRevealAt?: string;  // Server-enforced
  isRevealed: boolean;
  createdAt: string;
  updatedAt: string;
}

// ========== NOTES BOARD (CORKBOARD) ==========
export interface StickyNote {
  id: string;
  workspaceId: string;
  authorId: string;
  content: string;
  color: string;          // e.g. '#FFF9C4'
  textColor: string;      // e.g. '#AD1457'
  x: number;
  y: number;
  rotation: number;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

// ========== BUSINESS CORNER ==========
export type BusinessStatus = 'idea' | 'researching' | 'planning' | 'launched' | 'paused' | 'abandoned';

export interface BusinessTask {
  id: string;
  text: string;
  done: boolean;
}

export interface BusinessIdea {
  id: string;
  workspaceId: string;
  createdBy: string;
  businessName: string;
  industry?: string;
  description: string;
  problemSolved?: string;
  targetAudience?: string;
  estimatedInvestment?: number;
  estimatedRevenue?: number;
  researchLinks: string[];
  tasks: BusinessTask[];
  status: BusinessStatus;
  notes?: string;
  coverImageUrl?: string;
  isActive: boolean;        // Module activation state
  createdAt: string;
  updatedAt: string;
}

// ========== GLOW-UP JOURNEY ==========
export interface WorkoutEntry {
  id: string;
  userId: string;
  date: string;
  workoutType: string;
  exercises: Array<{
    name: string;
    sets?: number;
    reps?: number;
    duration?: number;
    notes?: string;
  }>;
  notes?: string;
  createdAt: string;
}

export interface FoodLog {
  id: string;
  userId: string;
  date: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  description: string;
  calories?: number;
  imageUrl?: string;
  notes?: string;
  createdAt: string;
}

export interface HabitEntry {
  id: string;
  userId: string;
  habitName: string;
  frequency: 'daily' | 'weekly';
  targetCount: number;
  completionLog: Array<{ date: string; done: boolean }>;
  streak: number;
  createdAt: string;
}

export interface PersonalGoal {
  id: string;
  userId: string;
  title: string;
  description?: string;
  startValue?: number;
  targetValue?: number;
  currentValue?: number;
  unit?: string;
  targetDate?: string;
  isCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GlowUpProfile {
  userId: string;
  workouts: WorkoutEntry[];
  foodLogs: FoodLog[];
  habits: HabitEntry[];
  goals: PersonalGoal[];
  progressNotes: Array<{ id: string; date: string; content: string; imageUrl?: string }>;
  sharedWithPartner: boolean;
}
