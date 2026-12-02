import { WishlistItem, UserProfile, MonthlyBudget, CalendarEvent, ActivityLog, MediaItem } from '@/types';

export const DEMO_USER_1: UserProfile = {
  id: 'usr_partner_1',
  email: 'alex@ourlittleworld.app',
  displayName: 'Alex',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
  partnerNickname: 'My Bear',
  preferredColor: 'sage',
  createdAt: '2026-01-01T00:00:00Z',
};

export const DEMO_USER_2: UserProfile = {
  id: 'usr_partner_2',
  email: 'sam@ourlittleworld.app',
  displayName: 'Sam',
  avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80',
  partnerNickname: 'Sunflower',
  preferredColor: 'terracotta',
  createdAt: '2026-01-01T00:00:00Z',
};

export const INITIAL_WISHLIST_ITEMS: WishlistItem[] = [
  {
    id: 'item-1',
    workspaceId: 'ws-default',
    category: 'food',
    title: 'Cafe L’Amour Bakery & Bistro',
    description: 'Cozy heritage cafe known for woodfired sourdough pizzas and lavender hot chocolate.',
    locationName: 'Jubilee Hills, Hyderabad',
    address: 'Road No. 45, Jubilee Hills, Hyderabad',
    lat: 17.4326,
    lng: 78.4071,
    mapUrl: 'https://maps.google.com/?q=Cafe+LAmour+Jubilee+Hills',
    websiteUrl: 'https://cafelamour.com',
    socialUrl: 'https://instagram.com/cafelamour',
    status: 'active',
    plannedDate: '2026-12-05',
    isArchived: false,
    createdBy: DEMO_USER_1.id,
    createdAt: '2026-11-20T10:00:00Z',
    updatedAt: '2026-11-21T11:00:00Z',
    coverImageUrl: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=80',
    foodDetails: {
      cuisine: 'French Bistro & Cafe',
      mustTryDishes: [
        { id: 'd-1', name: 'Lavender Hot Chocolate', tried: false, notes: 'Rich artisanal cocoa' },
        { id: 'd-2', name: 'Wild Mushroom Tart', tried: true, notes: 'Super crispy crust' },
        { id: 'd-3', name: 'Almond Croissant', tried: false }
      ]
    },
    ratings: {
      [DEMO_USER_1.id]: { userId: DEMO_USER_1.id, desire: 5, urgency: 4, excitement: 5 },
      [DEMO_USER_2.id]: { userId: DEMO_USER_2.id, desire: 4, urgency: 5, excitement: 4 }
    },
    budget: {
      user1Estimated: 1200,
      user2Estimated: 1200,
      combinedEstimated: 2400,
      user1Actual: 0,
      user2Actual: 0,
      combinedActual: 0,
      currency: 'INR'
    },
    referenceCount: 4,
    memoryCount: 1
  },
  {
    id: 'item-2',
    workspaceId: 'ws-default',
    category: 'dessert',
    title: 'Matcha Mille Crepe Cake',
    description: 'Twenty delicate handmade green tea crepes layered with light organic matcha cream.',
    locationName: 'Artisan Pastry Lab',
    address: 'Banjara Hills, Hyderabad',
    status: 'active',
    plannedDate: '2026-11-28',
    isArchived: false,
    createdBy: DEMO_USER_2.id,
    createdAt: '2026-11-18T14:30:00Z',
    updatedAt: '2026-11-19T09:15:00Z',
    coverImageUrl: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80',
    dessertDetails: {
      dessertType: 'Crepe Cake',
      shopName: 'Artisan Pastry Lab'
    },
    ratings: {
      [DEMO_USER_1.id]: { userId: DEMO_USER_1.id, desire: 5, urgency: 5, excitement: 5 },
      [DEMO_USER_2.id]: { userId: DEMO_USER_2.id, desire: 5, urgency: 4, excitement: 5 }
    },
    budget: {
      user1Estimated: 450,
      user2Estimated: 450,
      combinedEstimated: 900,
      user1Actual: 0,
      user2Actual: 0,
      combinedActual: 0,
      currency: 'INR'
    },
    referenceCount: 2,
    memoryCount: 0
  },
  {
    id: 'item-3',
    workspaceId: 'ws-default',
    category: 'shopping',
    title: 'Vintage Instant Polaroid Camera',
    description: 'Pastel sage green instant camera to take analog scrapbook memories on our adventures.',
    status: 'active',
    isArchived: false,
    createdBy: DEMO_USER_1.id,
    createdAt: '2026-11-10T12:00:00Z',
    updatedAt: '2026-11-12T15:20:00Z',
    coverImageUrl: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=80',
    shoppingDetails: {
      productCategory: 'Electronics & Memory',
      purchaseStatus: 'want_to_buy',
      intendedPurchaserId: DEMO_USER_1.id
    },
    ratings: {
      [DEMO_USER_1.id]: { userId: DEMO_USER_1.id, desire: 5, urgency: 3, excitement: 5 },
      [DEMO_USER_2.id]: { userId: DEMO_USER_2.id, desire: 4, urgency: 3, excitement: 4 }
    },
    budget: {
      user1Estimated: 6500,
      user2Estimated: 0,
      combinedEstimated: 6500,
      user1Actual: 0,
      user2Actual: 0,
      combinedActual: 0,
      currency: 'INR'
    },
    referenceCount: 3,
    memoryCount: 0
  },
  {
    id: 'item-4',
    workspaceId: 'ws-default',
    category: 'todo',
    title: 'Sunset Pottery Workshop for Two',
    description: 'Learn wheel throwing together, shape our own ceramic mugs and glaze them with pastel shades.',
    locationName: 'Clay & Kiln Studio, Gachibowli',
    lat: 17.4401,
    lng: 78.3489,
    status: 'planned',
    plannedDate: '2026-12-14',
    isArchived: false,
    createdBy: DEMO_USER_2.id,
    createdAt: '2026-11-15T18:00:00Z',
    updatedAt: '2026-11-22T08:00:00Z',
    coverImageUrl: 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=800&q=80',
    todoDetails: {
      subtasks: [
        { id: 'st-1', text: 'Check weekend slot availability', done: true },
        { id: 'st-2', text: 'Reserve double wheel couple pass', done: true },
        { id: 'st-3', text: 'Pick up fired ceramic pieces after 2 weeks', done: false }
      ]
    },
    ratings: {
      [DEMO_USER_1.id]: { userId: DEMO_USER_1.id, desire: 5, urgency: 4, excitement: 5 },
      [DEMO_USER_2.id]: { userId: DEMO_USER_2.id, desire: 5, urgency: 4, excitement: 5 }
    },
    budget: {
      user1Estimated: 1750,
      user2Estimated: 1750,
      combinedEstimated: 3500,
      user1Actual: 3500,
      user2Actual: 0,
      combinedActual: 3500,
      currency: 'INR'
    },
    referenceCount: 3,
    memoryCount: 2
  },
  {
    id: 'item-5',
    workspaceId: 'ws-default',
    category: 'travel',
    title: 'Japan Cherry Blossom Trip',
    description: 'Dream spring journey across Kyoto, Tokyo and Takayama during peak sakura blooms.',
    locationName: 'Japan',
    lat: 36.2048,
    lng: 138.2529,
    status: 'active',
    plannedDate: '2027-04-01',
    isArchived: false,
    createdBy: DEMO_USER_1.id,
    createdAt: '2026-11-01T09:00:00Z',
    updatedAt: '2026-11-20T17:00:00Z',
    coverImageUrl: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80',
    travelDetails: {
      countryName: 'Japan',
      preferredSeason: 'Spring (Late March - Mid April)',
      estimatedDays: 14,
      travelNotes: 'Look into JR Rail pass, rent kimono in Gion, book ryokan in Hakone with private onsen.',
      cities: [
        {
          id: 'city-1',
          countryItemId: 'item-5',
          name: 'Kyoto',
          description: 'Historical heartland, moss gardens, bamboo groves and wooden shrines.',
          estimatedDays: 5,
          estimatedBudget: 80000,
          lat: 35.0116,
          lng: 135.7681,
          coverImageUrl: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=600&q=80',
          attractions: [
            {
              id: 'att-1',
              cityId: 'city-1',
              name: 'Fushimi Inari Shrine',
              location: 'Fushimi Ward, Kyoto',
              estimatedCost: 0,
              isVisited: false,
              notes: 'Hike thousand torii gates early morning at sunrise.'
            },
            {
              id: 'att-2',
              cityId: 'city-1',
              name: 'Arashiyama Bamboo Grove',
              location: 'Arashiyama, Kyoto',
              estimatedCost: 1500,
              isVisited: false,
              notes: 'Rent bicycles and visit the monkey park.'
            }
          ]
        },
        {
          id: 'city-2',
          countryItemId: 'item-5',
          name: 'Tokyo',
          description: 'Modern metropolis, teamLab borderless art, vintage thrift shops in Shimokitazawa.',
          estimatedDays: 6,
          estimatedBudget: 95000,
          lat: 35.6762,
          lng: 139.6503,
          coverImageUrl: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=600&q=80',
          attractions: [
            {
              id: 'att-3',
              cityId: 'city-2',
              name: 'teamLab Planets',
              location: 'Toyosu, Tokyo',
              estimatedCost: 4500,
              isVisited: false,
              notes: 'Immersive digital water art exhibition.'
            }
          ]
        }
      ]
    },
    ratings: {
      [DEMO_USER_1.id]: { userId: DEMO_USER_1.id, desire: 5, urgency: 3, excitement: 5 },
      [DEMO_USER_2.id]: { userId: DEMO_USER_2.id, desire: 5, urgency: 3, excitement: 5 }
    },
    budget: {
      user1Estimated: 125000,
      user2Estimated: 125000,
      combinedEstimated: 250000,
      user1Actual: 0,
      user2Actual: 0,
      combinedActual: 0,
      currency: 'INR'
    },
    referenceCount: 8,
    memoryCount: 0
  }
];

export const INITIAL_MONTHLY_BUDGET: MonthlyBudget = {
  id: 'mb-current',
  workspaceId: 'ws-default',
  month: 11,
  year: 2026,
  combinedLimit: 25000,
  user1Limit: 12500,
  user2Limit: 12500,
  plannedSpending: 18400,
  actualSpending: 9200,
  notes: 'November dates, pottery workshop and cozy cafe outings.'
};

export const INITIAL_CALENDAR_EVENTS: CalendarEvent[] = [
  {
    id: 'evt-1',
    workspaceId: 'ws-default',
    linkedItemId: 'item-2',
    title: 'Matcha Crepe Cake Date',
    description: 'Afternoon tea and pastry date at Artisan Pastry Lab',
    startTime: '2026-11-28T16:00:00Z',
    endTime: '2026-11-28T17:30:00Z',
    location: 'Banjara Hills, Hyderabad',
    estimatedBudget: 900,
    status: 'scheduled',
    createdBy: DEMO_USER_2.id,
    createdAt: '2026-11-19T09:30:00Z'
  },
  {
    id: 'evt-2',
    workspaceId: 'ws-default',
    linkedItemId: 'item-1',
    title: 'Dinner at Cafe L’Amour',
    description: 'Candlelight dinner and tasting wild mushroom tart',
    startTime: '2026-12-05T19:30:00Z',
    endTime: '2026-12-05T21:30:00Z',
    location: 'Jubilee Hills, Hyderabad',
    estimatedBudget: 2400,
    status: 'scheduled',
    createdBy: DEMO_USER_1.id,
    createdAt: '2026-11-21T11:00:00Z'
  },
  {
    id: 'evt-3',
    workspaceId: 'ws-default',
    linkedItemId: 'item-4',
    title: 'Sunset Pottery Workshop',
    description: 'Handmade ceramic mugs throwing session',
    startTime: '2026-12-14T17:00:00Z',
    endTime: '2026-12-14T19:00:00Z',
    location: 'Clay & Kiln Studio, Gachibowli',
    estimatedBudget: 3500,
    status: 'scheduled',
    createdBy: DEMO_USER_2.id,
    createdAt: '2026-11-22T08:30:00Z'
  }
];

export const INITIAL_MEMORIES: MediaItem[] = [
  {
    id: 'mem-1',
    workspaceId: 'ws-default',
    itemId: 'item-4',
    type: 'memory',
    storagePath: 'memories/clay-hands.jpg',
    url: 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=800&q=80',
    fileName: 'clay-hands.jpg',
    caption: 'Our hands covered in clay, laughing as the first pot wobbled!',
    displayOrder: 1,
    experienceDate: '2026-11-14',
    uploadedBy: DEMO_USER_2.id,
    createdAt: '2026-11-14T20:30:00Z'
  },
  {
    id: 'mem-2',
    workspaceId: 'ws-default',
    itemId: 'item-1',
    type: 'memory',
    storagePath: 'memories/wild-mushroom-tart.jpg',
    url: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=80',
    fileName: 'wild-mushroom-tart.jpg',
    caption: 'First time trying the truffle wild mushroom tart. 10/10 delicious!',
    displayOrder: 2,
    experienceDate: '2026-11-18',
    uploadedBy: DEMO_USER_1.id,
    createdAt: '2026-11-18T22:00:00Z'
  }
];

export const INITIAL_ACTIVITY_LOGS: ActivityLog[] = [
  {
    id: 'act-1',
    workspaceId: 'ws-default',
    userId: DEMO_USER_1.id,
    userName: DEMO_USER_1.displayName,
    userAvatar: DEMO_USER_1.avatarUrl,
    action: 'added a new Food Place',
    entityType: 'item',
    metadata: { title: 'Cafe L’Amour Bakery & Bistro', category: 'food' },
    createdAt: '2026-11-20T10:00:00Z'
  },
  {
    id: 'act-2',
    workspaceId: 'ws-default',
    userId: DEMO_USER_2.id,
    userName: DEMO_USER_2.displayName,
    userAvatar: DEMO_USER_2.avatarUrl,
    action: 'rated excitement 5/5 for',
    entityType: 'rating',
    metadata: { title: 'Cafe L’Amour Bakery & Bistro' },
    createdAt: '2026-11-20T10:15:00Z'
  },
  {
    id: 'act-3',
    workspaceId: 'ws-default',
    userId: DEMO_USER_2.id,
    userName: DEMO_USER_2.displayName,
    userAvatar: DEMO_USER_2.avatarUrl,
    action: 'added a new memory photo to',
    entityType: 'media',
    metadata: { title: 'Sunset Pottery Workshop for Two' },
    createdAt: '2026-11-21T09:40:00Z'
  },
  {
    id: 'act-4',
    workspaceId: 'ws-default',
    userId: DEMO_USER_1.id,
    userName: DEMO_USER_1.displayName,
    userAvatar: DEMO_USER_1.avatarUrl,
    action: 'scheduled date on calendar for',
    entityType: 'calendar',
    metadata: { title: 'Dinner at Cafe L’Amour', date: 'Dec 5, 2026' },
    createdAt: '2026-11-21T11:00:00Z'
  }
];
