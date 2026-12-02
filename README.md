# Our Little World 📖✨

A private, shared lifestyle planner and digital scrapbook for exactly two partners.

Inspired by the visual warmth of **Pinterest**, the structural organization of **Notion**, the coordination of **Google Calendar**, the warmth of **Google Photos**, and a **three-tier budgeting system** (individual estimates, partner estimates, combined estimates vs. actuals).

---

## 🎨 Visual Identity & Design System
- **Palette**: Cream & warm off-white canvas (`#FAF8F5`), sage green primary (`#84937F`), soft terracotta, blush pink, and lavender accents.
- **Typography**: Editorial serif (*Playfair Display*) paired with modern humanist sans-serif (*Plus Jakarta Sans*).
- **Aesthetic**: Polaroid frames with soft shadows, vintage scrapbook cards, tactile pills, and mobile-first touch ergonomics.

---

## 🚀 Key Modules & Capabilities

### 1. Wishlist System (5 Core Categories)
Every category supports unique metadata, search, sorting, tag filtering, budget feasibility filters, saved reels (up to 10 URLs per item), and completed/archive workflows:
- **Little Date Spots (`food`)**: Must-try dishes checklist, cuisine, address, coordinates, Google Maps link, social/Instagram link.
- **Heavenly Bliss (`dessert`)**: Sweet craving type, bakery/shop name, location, price estimate.
- **Little Treasures (`shopping`)**: Product category, purchase status (`considering`, `want_to_buy`, `purchased`), intended purchaser.
- **Our Adventures (`todo`)**: Subtasks and action checklists with live check toggles.
- **Faraway Dreams (`travel`)**: Hierarchical Country → Cities → Attractions planner with preferred season, days, budget, and map pins.

### 2. Priority & Rating Engine
- Each partner independently rates items on 3 criteria:
  - **Desire** (1 to 5, 50% weight)
  - **Urgency** (1 to 5, 30% weight)
  - **Excitement** (1 to 5, 20% weight)
- **Individual Score**: $S = 0.5 \times \text{Desire} + 0.3 \times \text{Urgency} + 0.2 \times \text{Excitement}$
- **Combined Score**: $C = (S_1 + S_2) / 2$
- Scores calculate dynamically; missing ratings are never treated as 0.

### 3. Photographs: Strict Separation of References vs. Memories
- **References & Inspo**: Screenshots, Pinterest moodboards, menu previews before visiting.
- **Memories**: Actual photos taken during the date/trip, with captions and experience dates.

### 4. Budget System
- **Individual Item Budgets**: User 1 estimate, User 2 estimate, combined estimate, and separate actual expenses.
- **Monthly Budgets**: Total monthly allocation limits and progress bars.
- **Feasibility Filter**: Filter wishes achievable under a specified amount (e.g. $\le$ ₹2,000).

### 5. Shared Calendar
- Month view and Agenda view.
- Supports scheduling dates, linking directly to existing wishlist items, and estimating budgets.

### 6. Phase 2 Relationship & Lifestyle Spaces
- **Secret Surprises & Behind the Surprise**: Strictly owner-private surprise planner and preparation journal (enforced via `created_by = auth.uid()` RLS policies and never leaked to shared activity feeds).
- **Birthday Diaries**: Year-by-year birthday memories, letters, gifts, and photos for both partners.
- **Little Love Notes**: Letter-style inbox/sent box with unread badges, favourites, archive, and scheduled reveal timestamps.
- **Notes Board (Corkboard)**: Draggable pastel sticky notes with handwritten typography (`Kalam`), drag-to-trash deletion, and undo history.
- **Our Glow-Up Journey**: Private per-user workouts, food log, habits, goals, and optional partner sharing.
- **World Map**: Interactive pin explorer for planned and visited spots with Framer Motion pin-to-story transitions.
- **Our Business Corner**: Optional activatable workspace for shared venture ideas (deactivating preserves data).

### 7. Progressive Web App (PWA) & iOS Safari Support
- PWA manifest, service worker precaching, standalone display mode, safe-area viewport support for iPhone Dynamic Island and notches.

## 🗺️ Google Maps API Setup
1. In Google Cloud Console, enable **Maps JavaScript API**.
2. Create an API key and restrict it to **HTTP referrers** matching your local/production origins.
3. Add `VITE_GOOGLE_MAPS_API_KEY=your-key` to `.env`. (Without a key, the app renders a fallback Scrapbook Atlas Preview.)

---

## 🛠️ Technology Stack
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Lucide React, React Router v7.
- **Backend / Database**: Supabase (PostgreSQL, Supabase Auth, Storage, Row Level Security).
- **Offline / PWA**: Vite PWA plugin with Workbox precaching and dual LocalStorage fallback.

---

## 📦 Running the Application Locally

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Local Development Server
```bash
npm run dev
```
Open your browser at `http://localhost:5173`.

### 3. Production Build
```bash
npm run build
```

---

## 🗄️ Supabase Database & Security Setup

The PostgreSQL migration files are located at:
- `supabase/migrations/20260224000001_initial_schema.sql`
- `supabase/migrations/20260226000002_phase2_schema.sql`

To apply them to your Supabase project:
1. Log in to [Supabase Console](https://supabase.com).
2. Go to **SQL Editor** -> **New Query**.
3. Run `20260224000001_initial_schema.sql` followed by `20260226000002_phase2_schema.sql`.
4. Copy your project URL and Anon Key into `.env`:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### Row Level Security (RLS) Enforcements:
- All tables (`workspaces`, `profiles`, `items`, `item_ratings`, `media`, `item_budgets`, `monthly_budgets`, `calendar_events`) enforce workspace membership.
- Users can view partner ratings, but can only modify their own ratings.
- Storage bucket `our-little-world-media` is private and restricted to authenticated workspace partners.
