import React, { useState } from 'react';
import { 
  X, 
  Utensils, 
  Cake, 
  ShoppingBag, 
  CheckSquare, 
  Globe, 
  Plus, 
  Trash2,
  Wallet,
  Sparkles
} from 'lucide-react';
import { WishlistCategory, WishlistItem, FoodDish, Subtask, TravelCity, CATEGORY_DISPLAY_NAMES } from '@/types';
import { useApp } from '@/contexts/AppContext';
import { searchPlacesByName } from '@/services/maps/placesService';

interface AddItemModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AddItemModal: React.FC<AddItemModalProps> = ({ isOpen, onClose }) => {
  const { addItem, currentUser } = useApp();

  const [category, setCategory] = useState<WishlistCategory>('food');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [locationName, setLocationName] = useState('');
  const [address] = useState('');
  const [mapUrl, setMapUrl] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [plannedDate, setPlannedDate] = useState('');
  const [deadlineDate, setDeadlineDate] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [locLookupStatus, setLocLookupStatus] = useState<string | null>(null);
  
  // Budget
  const [user1Est, setUser1Est] = useState<number>(0);
  const [user2Est, setUser2Est] = useState<number>(0);

  // Ratings
  const [desire, setDesire] = useState(5);
  const [urgency, setUrgency] = useState(4);
  const [excitement, setExcitement] = useState(5);

  // Category specific state
  // 1. Food
  const [cuisine, setCuisine] = useState('');
  const [dishes, setDishes] = useState<FoodDish[]>([
    { id: '1', name: '', tried: false }
  ]);

  // 2. Dessert
  const [dessertType, setDessertType] = useState('');
  const [shopName, setShopName] = useState('');

  // 3. Shopping
  const [productCategory, setProductCategory] = useState('');
  const [purchaseStatus, setPurchaseStatus] = useState<'considering' | 'want_to_buy' | 'purchased'>('want_to_buy');

  // 4. To Do
  const [subtasks, setSubtasks] = useState<Subtask[]>([
    { id: '1', text: '', done: false }
  ]);

  // 5. Travel
  const [countryName] = useState('');
  const [preferredSeason, setPreferredSeason] = useState('');
  const [estimatedDays, setEstimatedDays] = useState(7);
  const [travelNotes] = useState('');
  const [cities, setCities] = useState<TravelCity[]>([]);
  const [newCityName, setNewCityName] = useState('');

  if (!isOpen) return null;

  const handleAddDish = () => {
    setDishes(prev => [...prev, { id: String(Date.now()), name: '', tried: false }]);
  };

  const handleRemoveDish = (index: number) => {
    setDishes(prev => prev.filter((_, i) => i !== index));
  };

  const handleAddSubtask = () => {
    setSubtasks(prev => [...prev, { id: String(Date.now()), text: '', done: false }]);
  };

  const handleRemoveSubtask = (index: number) => {
    setSubtasks(prev => prev.filter((_, i) => i !== index));
  };

  const handleAddCity = () => {
    if (!newCityName.trim()) return;
    setCities(prev => [
      ...prev,
      {
        id: String(Date.now()),
        countryItemId: '',
        name: newCityName.trim(),
        estimatedDays: 2,
        estimatedBudget: 0,
        attractions: []
      }
    ]);
    setNewCityName('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const combinedEst = Number(user1Est || 0) + Number(user2Est || 0);

    const newItemData: Partial<WishlistItem> = {
      category,
      title: title.trim(),
      description: description.trim(),
      locationName: locationName.trim(),
      address: address.trim(),
      mapUrl: mapUrl.trim(),
      websiteUrl: websiteUrl.trim(),
      coverImageUrl: coverImageUrl.trim() || undefined,
      plannedDate: plannedDate || undefined,
      deadlineDate: deadlineDate || undefined,
      lat: lat ? parseFloat(lat) : undefined,
      lng: lng ? parseFloat(lng) : undefined,
      status: 'active',
      budget: {
        user1Estimated: Number(user1Est) || 0,
        user2Estimated: Number(user2Est) || 0,
        combinedEstimated: combinedEst,
        user1Actual: 0,
        user2Actual: 0,
        combinedActual: 0,
        currency: 'INR'
      },
      ratings: {
        [currentUser.id]: {
          userId: currentUser.id,
          desire,
          urgency,
          excitement,
          updatedAt: new Date().toISOString()
        }
      }
    };

    if (category === 'food') {
      newItemData.foodDetails = {
        cuisine,
        mustTryDishes: dishes.filter(d => d.name.trim() !== '')
      };
    } else if (category === 'dessert') {
      newItemData.dessertDetails = {
        dessertType,
        shopName
      };
    } else if (category === 'shopping') {
      newItemData.shoppingDetails = {
        productCategory,
        purchaseStatus,
        intendedPurchaserId: currentUser.id
      };
    } else if (category === 'todo') {
      newItemData.todoDetails = {
        subtasks: subtasks.filter(s => s.text.trim() !== '')
      };
    } else if (category === 'travel') {
      newItemData.travelDetails = {
        countryName: countryName || title,
        preferredSeason,
        estimatedDays,
        travelNotes,
        cities
      };
    }

    addItem(newItemData);
    onClose();
  };

  const categories = [
    { id: 'food', label: CATEGORY_DISPLAY_NAMES.food, icon: Utensils },
    { id: 'dessert', label: CATEGORY_DISPLAY_NAMES.dessert, icon: Cake },
    { id: 'shopping', label: CATEGORY_DISPLAY_NAMES.shopping, icon: ShoppingBag },
    { id: 'todo', label: CATEGORY_DISPLAY_NAMES.todo, icon: CheckSquare },
    { id: 'travel', label: CATEGORY_DISPLAY_NAMES.travel, icon: Globe },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-[#FAF8F5] border border-cream-300 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden my-auto animate-in fade-in duration-200">
        
        {/* Header */}
        <div className="px-6 py-4 bg-white border-b border-cream-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-sage-100 flex items-center justify-center text-sage-600">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-serif font-bold text-xl text-stone-800">Add to Our Wishlist</h2>
              <p className="text-xs text-stone-500">Add a shared dream, craving or future journey</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-cream-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Category Tabs */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-2 uppercase tracking-wider">Select Category</label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {categories.map((c) => {
                const Icon = c.icon;
                const isSelected = category === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCategory(c.id as WishlistCategory)}
                    className={`flex flex-col items-center justify-center py-2.5 px-2 rounded-xl text-xs font-medium border transition-all ${
                      isSelected
                        ? 'bg-sage-500 border-sage-600 text-white shadow-sm'
                        : 'bg-white border-cream-300 text-stone-600 hover:border-sage-300'
                    }`}
                  >
                    <Icon className="w-4 h-4 mb-1" />
                    <span className="text-[11px] truncate w-full text-center">{c.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Common Fields */}
          <div className="space-y-4 bg-white p-4 rounded-xl border border-cream-200">
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">
                {category === 'travel' ? 'Destination / Country Name *' : 'Name / Title *'}
              </label>
              <input 
                type="text" 
                required 
                value={title} 
                onChange={(e) => setTitle(e.target.value)} 
                placeholder={category === 'food' ? 'e.g. Cafe L’Amour' : category === 'dessert' ? 'e.g. Japanese Souffle Pancakes' : 'e.g. Sunset Pottery Workshop'}
                className="w-full text-sm bg-cream-50 border border-cream-300 rounded-lg px-3 py-2 text-stone-800 focus:outline-none focus:ring-2 focus:ring-sage-400"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">Description / Notes</label>
              <textarea 
                rows={2} 
                value={description} 
                onChange={(e) => setDescription(e.target.value)} 
                placeholder="Why is this special to us? What are we looking forward to?"
                className="w-full text-sm bg-cream-50 border border-cream-300 rounded-lg px-3 py-2 text-stone-800 focus:outline-none focus:ring-2 focus:ring-sage-400"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-medium text-stone-700">Location or Neighborhood</label>
                  <button
                    type="button"
                    onClick={async () => {
                      const q = locationName.trim() || title.trim();
                      if (!q) return;
                      setLocLookupStatus('Resolving...');
                      const res = await searchPlacesByName(q);
                      if (res.status === 'OK' && res.candidates[0]) {
                        const c = res.candidates[0];
                        setLat(String(c.lat));
                        setLng(String(c.lng));
                        if (!locationName.trim()) setLocationName(c.formattedAddress || c.name);
                        setLocLookupStatus('✓ Pinned on World Map');
                      } else {
                        setLocLookupStatus(res.status === 'NOT_CONFIGURED' ? 'Maps API key not configured' : 'Location not found');
                      }
                    }}
                    className="text-[11px] font-semibold text-plum-700 hover:underline"
                  >
                    Auto-resolve Pin
                  </button>
                </div>
                <input 
                  type="text" 
                  value={locationName} 
                  onChange={(e) => setLocationName(e.target.value)} 
                  placeholder="e.g. Jubilee Hills, Hyderabad"
                  className="w-full text-sm bg-cream-50 border border-cream-300 rounded-lg px-3 py-2 text-stone-800 focus:outline-none focus:ring-2 focus:ring-sage-400"
                />
                {locLookupStatus && (
                  <p className="text-[10px] text-stone-500 mt-1">{locLookupStatus}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Cover Photo URL</label>
                <input 
                  type="url" 
                  value={coverImageUrl} 
                  onChange={(e) => setCoverImageUrl(e.target.value)} 
                  placeholder="https://images.unsplash.com/..."
                  className="w-full text-sm bg-cream-50 border border-cream-300 rounded-lg px-3 py-2 text-stone-800 focus:outline-none focus:ring-2 focus:ring-sage-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Google Maps / URL Link</label>
                <input 
                  type="url" 
                  value={mapUrl} 
                  onChange={(e) => setMapUrl(e.target.value)} 
                  placeholder="https://maps.google.com/?q=..."
                  className="w-full text-sm bg-cream-50 border border-cream-300 rounded-lg px-3 py-2 text-stone-800 focus:outline-none focus:ring-2 focus:ring-sage-400"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Website / Instagram Link</label>
                <input 
                  type="url" 
                  value={websiteUrl} 
                  onChange={(e) => setWebsiteUrl(e.target.value)} 
                  placeholder="https://instagram.com/..."
                  className="w-full text-sm bg-cream-50 border border-cream-300 rounded-lg px-3 py-2 text-stone-800 focus:outline-none focus:ring-2 focus:ring-sage-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Latitude (for World Map)</label>
                <input
                  type="number"
                  step="any"
                  value={lat}
                  onChange={(e) => setLat(e.target.value)}
                  placeholder="e.g. 17.4326"
                  className="w-full text-sm bg-cream-50 border border-cream-300 rounded-lg px-3 py-2 text-stone-800 focus:outline-none focus:ring-2 focus:ring-sage-400"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Longitude (for World Map)</label>
                <input
                  type="number"
                  step="any"
                  value={lng}
                  onChange={(e) => setLng(e.target.value)}
                  placeholder="e.g. 78.4071"
                  className="w-full text-sm bg-cream-50 border border-cream-300 rounded-lg px-3 py-2 text-stone-800 focus:outline-none focus:ring-2 focus:ring-sage-400"
                />
              </div>
            </div>
          </div>

          {/* Category-Specific Dynamic Form Sections */}
          {/* 1. Food Places Form Fields */}
          {category === 'food' && (
            <div className="bg-white p-4 rounded-xl border border-cream-200 space-y-3">
              <h4 className="text-xs font-bold text-stone-800 uppercase tracking-wider flex items-center gap-1.5">
                <Utensils className="w-3.5 h-3.5 text-sage-600" /> Food & Dining Details
              </h4>
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Cuisine</label>
                <input 
                  type="text" 
                  value={cuisine} 
                  onChange={(e) => setCuisine(e.target.value)} 
                  placeholder="e.g. French Bistro, Italian, Korean BBQ"
                  className="w-full text-sm bg-cream-50 border border-cream-300 rounded-lg px-3 py-2 text-stone-800"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-stone-700">Must-Try Dishes Checklist</label>
                  <button 
                    type="button" 
                    onClick={handleAddDish} 
                    className="text-[11px] font-semibold text-sage-600 hover:text-sage-700 flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Add Dish
                  </button>
                </div>
                <div className="space-y-2">
                  {dishes.map((dish, idx) => (
                    <div key={dish.id} className="flex items-center gap-2">
                      <input 
                        type="text" 
                        value={dish.name} 
                        onChange={(e) => {
                          const val = e.target.value;
                          setDishes(prev => prev.map((d, i) => i === idx ? { ...d, name: val } : d));
                        }}
                        placeholder={`Dish #${idx + 1} e.g. Truffle Mushroom Pasta`}
                        className="flex-1 text-xs bg-cream-50 border border-cream-300 rounded-lg px-3 py-1.5 text-stone-800"
                      />
                      {dishes.length > 1 && (
                        <button 
                          type="button" 
                          onClick={() => handleRemoveDish(idx)}
                          className="p-1.5 text-stone-400 hover:text-rose-500"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 2. Desserts Form Fields */}
          {category === 'dessert' && (
            <div className="bg-white p-4 rounded-xl border border-cream-200 space-y-3">
              <h4 className="text-xs font-bold text-stone-800 uppercase tracking-wider flex items-center gap-1.5">
                <Cake className="w-3.5 h-3.5 text-softpink-400" /> Sweet Craving Details
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Dessert Type</label>
                  <input 
                    type="text" 
                    value={dessertType} 
                    onChange={(e) => setDessertType(e.target.value)} 
                    placeholder="e.g. Mille Crepe, Gelato, Basque Cheesecake"
                    className="w-full text-sm bg-cream-50 border border-cream-300 rounded-lg px-3 py-2 text-stone-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Shop / Bakery Name</label>
                  <input 
                    type="text" 
                    value={shopName} 
                    onChange={(e) => setShopName(e.target.value)} 
                    placeholder="e.g. Concu, Artisan Pastry Lab"
                    className="w-full text-sm bg-cream-50 border border-cream-300 rounded-lg px-3 py-2 text-stone-800"
                  />
                </div>
              </div>
            </div>
          )}

          {/* 3. Shopping Form Fields */}
          {category === 'shopping' && (
            <div className="bg-white p-4 rounded-xl border border-cream-200 space-y-3">
              <h4 className="text-xs font-bold text-stone-800 uppercase tracking-wider flex items-center gap-1.5">
                <ShoppingBag className="w-3.5 h-3.5 text-terracotta-400" /> Product Details
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Product Category</label>
                  <input 
                    type="text" 
                    value={productCategory} 
                    onChange={(e) => setProductCategory(e.target.value)} 
                    placeholder="e.g. Home Decor, Photography, Fashion"
                    className="w-full text-sm bg-cream-50 border border-cream-300 rounded-lg px-3 py-2 text-stone-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Purchase Status</label>
                  <select 
                    value={purchaseStatus} 
                    onChange={(e) => setPurchaseStatus(e.target.value as any)}
                    className="w-full text-sm bg-cream-50 border border-cream-300 rounded-lg px-3 py-2 text-stone-800"
                  >
                    <option value="considering">Considering</option>
                    <option value="want_to_buy">Want to buy</option>
                    <option value="purchased">Purchased</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* 4. To Do Form Fields */}
          {category === 'todo' && (
            <div className="bg-white p-4 rounded-xl border border-cream-200 space-y-3">
              <h4 className="text-xs font-bold text-stone-800 uppercase tracking-wider flex items-center gap-1.5">
                <CheckSquare className="w-3.5 h-3.5 text-sage-600" /> Action Checklist & Subtasks
              </h4>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-stone-700">Subtasks</label>
                  <button 
                    type="button" 
                    onClick={handleAddSubtask} 
                    className="text-[11px] font-semibold text-sage-600 hover:text-sage-700 flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Add Step
                  </button>
                </div>
                <div className="space-y-2">
                  {subtasks.map((task, idx) => (
                    <div key={task.id} className="flex items-center gap-2">
                      <input 
                        type="text" 
                        value={task.text} 
                        onChange={(e) => {
                          const val = e.target.value;
                          setSubtasks(prev => prev.map((s, i) => i === idx ? { ...s, text: val } : s));
                        }}
                        placeholder={`Step #${idx + 1} e.g. Reserve tickets`}
                        className="flex-1 text-xs bg-cream-50 border border-cream-300 rounded-lg px-3 py-1.5 text-stone-800"
                      />
                      {subtasks.length > 1 && (
                        <button 
                          type="button" 
                          onClick={() => handleRemoveSubtask(idx)}
                          className="p-1.5 text-stone-400 hover:text-rose-500"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 5. Travel Form Fields */}
          {category === 'travel' && (
            <div className="bg-white p-4 rounded-xl border border-cream-200 space-y-3">
              <h4 className="text-xs font-bold text-stone-800 uppercase tracking-wider flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-lavender-400" /> Country & Cities Itinerary
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Preferred Season</label>
                  <input 
                    type="text" 
                    value={preferredSeason} 
                    onChange={(e) => setPreferredSeason(e.target.value)} 
                    placeholder="e.g. Spring Sakura, Autumn Foliage"
                    className="w-full text-sm bg-cream-50 border border-cream-300 rounded-lg px-3 py-2 text-stone-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Estimated Days</label>
                  <input 
                    type="number" 
                    value={estimatedDays} 
                    onChange={(e) => setEstimatedDays(Number(e.target.value))} 
                    className="w-full text-sm bg-cream-50 border border-cream-300 rounded-lg px-3 py-2 text-stone-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Add Cities / Regions</label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={newCityName} 
                    onChange={(e) => setNewCityName(e.target.value)}
                    placeholder="e.g. Kyoto, Tokyo, Osaka" 
                    className="flex-1 text-xs bg-cream-50 border border-cream-300 rounded-lg px-3 py-2 text-stone-800"
                  />
                  <button 
                    type="button" 
                    onClick={handleAddCity}
                    className="px-3 py-1.5 bg-sage-500 text-white rounded-lg text-xs font-medium"
                  >
                    Add City
                  </button>
                </div>

                {cities.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {cities.map((city, idx) => (
                      <span key={idx} className="bg-cream-100 border border-cream-300 px-2.5 py-1 rounded-md text-xs font-medium text-stone-700 flex items-center gap-1">
                        {city.name}
                        <button 
                          type="button" 
                          onClick={() => setCities(prev => prev.filter((_, i) => i !== idx))}
                          className="hover:text-rose-500"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Budget & Timeline */}
          <div className="bg-white p-4 rounded-xl border border-cream-200 space-y-3">
            <h4 className="text-xs font-bold text-stone-800 uppercase tracking-wider flex items-center gap-1.5">
              <Wallet className="w-3.5 h-3.5 text-sage-600" /> Budget & Timeline
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Your Estimated Share (₹)</label>
                <input 
                  type="number" 
                  value={user1Est || ''} 
                  onChange={(e) => setUser1Est(Number(e.target.value))} 
                  placeholder="0"
                  className="w-full text-sm bg-cream-50 border border-cream-300 rounded-lg px-3 py-2 text-stone-800"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Partner Estimated Share (₹)</label>
                <input 
                  type="number" 
                  value={user2Est || ''} 
                  onChange={(e) => setUser2Est(Number(e.target.value))} 
                  placeholder="0"
                  className="w-full text-sm bg-cream-50 border border-cream-300 rounded-lg px-3 py-2 text-stone-800"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Planned Date (Optional)</label>
                <input 
                  type="date" 
                  value={plannedDate} 
                  onChange={(e) => setPlannedDate(e.target.value)} 
                  className="w-full text-sm bg-cream-50 border border-cream-300 rounded-lg px-3 py-2 text-stone-800"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Optional Deadline</label>
                <input 
                  type="date" 
                  value={deadlineDate} 
                  onChange={(e) => setDeadlineDate(e.target.value)} 
                  className="w-full text-sm bg-cream-50 border border-cream-300 rounded-lg px-3 py-2 text-stone-800"
                />
              </div>
            </div>
          </div>

          {/* Your Initial Priority Rating */}
          <div className="bg-cream-50 p-4 rounded-xl border border-cream-200 space-y-3">
            <h4 className="text-xs font-bold text-stone-800 uppercase tracking-wider">
              Your Initial Rating ({currentUser.displayName})
            </h4>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] text-stone-600 mb-1">Desire (50%)</label>
                <select 
                  value={desire} 
                  onChange={(e) => setDesire(Number(e.target.value))}
                  className="w-full text-xs bg-white border border-cream-300 rounded-lg px-2 py-1.5"
                >
                  {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} ★</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-stone-600 mb-1">Urgency (30%)</label>
                <select 
                  value={urgency} 
                  onChange={(e) => setUrgency(Number(e.target.value))}
                  className="w-full text-xs bg-white border border-cream-300 rounded-lg px-2 py-1.5"
                >
                  {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} ★</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-stone-600 mb-1">Excitement (20%)</label>
                <select 
                  value={excitement} 
                  onChange={(e) => setExcitement(Number(e.target.value))}
                  className="w-full text-xs bg-white border border-cream-300 rounded-lg px-2 py-1.5"
                >
                  {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} ★</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Submit Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-cream-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-stone-600 hover:text-stone-800 text-sm font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-sage-500 hover:bg-sage-600 text-white font-medium text-sm rounded-xl shadow-md shadow-sage-600/20 active:scale-95 transition-all"
            >
              Save to Wishlist
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
