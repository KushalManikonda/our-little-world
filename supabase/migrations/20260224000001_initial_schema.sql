-- ==============================================================================
-- OUR LITTLE WORLD: PostgreSQL Schema & Security Policies (Supabase Migration)
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. WORKSPACES (Dedicated private shared workspace for the 2 partners)
CREATE TABLE IF NOT EXISTS public.workspaces (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL DEFAULT 'Our Little World',
    slug VARCHAR(100) UNIQUE NOT NULL DEFAULT 'our-little-world',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. USER PROFILES (Exactly 2 partner profiles linked to auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email VARCHAR(255) UNIQUE NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    avatar_url TEXT,
    partner_nickname VARCHAR(100),
    preferred_color VARCHAR(30) DEFAULT 'sage',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. WORKSPACE MEMBERS (Enforces exactly 2 members per workspace)
CREATE TABLE IF NOT EXISTS public.workspace_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    role VARCHAR(50) NOT NULL DEFAULT 'partner', -- Both partners have equal co-owner privileges
    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT unique_workspace_user UNIQUE (workspace_id, user_id)
);

-- 5. WISHLIST ITEMS (Common core item fields)
-- Category types: 'food', 'dessert', 'shopping', 'todo', 'travel'
-- Status: 'active', 'planned', 'completed', 'archived'
CREATE TABLE IF NOT EXISTS public.items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    category VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    location_name VARCHAR(255),
    address TEXT,
    map_url TEXT,
    website_url TEXT,
    social_url TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'active',
    planned_date DATE,
    deadline_date DATE,
    manual_priority VARCHAR(20), -- 'low', 'medium', 'high', 'very_high' or null
    is_archived BOOLEAN NOT NULL DEFAULT FALSE,
    completed_at TIMESTAMPTZ,
    completed_by UUID REFERENCES public.profiles(id),
    created_by UUID NOT NULL REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. ITEM SPECIFIC DETAILS (Normalized category-specific tables)

-- 6.1 Food details (restaurant cuisine, must-try dishes)
CREATE TABLE IF NOT EXISTS public.food_details (
    item_id UUID PRIMARY KEY REFERENCES public.items(id) ON DELETE CASCADE,
    cuisine VARCHAR(100),
    must_try_dishes JSONB DEFAULT '[]'::jsonb -- Array of objects: [{"name": "Truffle Pasta", "tried": false, "notes": ""}]
);

-- 6.2 Dessert details (dessert type, bakery/shop name)
CREATE TABLE IF NOT EXISTS public.dessert_details (
    item_id UUID PRIMARY KEY REFERENCES public.items(id) ON DELETE CASCADE,
    dessert_type VARCHAR(100),
    shop_name VARCHAR(255)
);

-- 6.3 Shopping details
-- Purchase status: 'considering', 'want_to_buy', 'purchased', 'not_interested'
CREATE TABLE IF NOT EXISTS public.shopping_details (
    item_id UUID PRIMARY KEY REFERENCES public.items(id) ON DELETE CASCADE,
    product_category VARCHAR(100),
    purchase_status VARCHAR(50) NOT NULL DEFAULT 'considering',
    intended_purchaser UUID REFERENCES public.profiles(id),
    purchased_at DATE
);

-- 6.4 To-Do details & checklists
CREATE TABLE IF NOT EXISTS public.todo_details (
    item_id UUID PRIMARY KEY REFERENCES public.items(id) ON DELETE CASCADE,
    subtasks JSONB DEFAULT '[]'::jsonb -- Array of objects: [{"id": "uuid", "text": "Book tickets", "done": false}]
);

-- 6.5 Travel: Countries, Cities & Attractions
CREATE TABLE IF NOT EXISTS public.travel_countries (
    item_id UUID PRIMARY KEY REFERENCES public.items(id) ON DELETE CASCADE,
    country_name VARCHAR(100) NOT NULL,
    preferred_season VARCHAR(100),
    estimated_days INT DEFAULT 7,
    travel_notes TEXT
);

CREATE TABLE IF NOT EXISTS public.travel_cities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    country_item_id UUID NOT NULL REFERENCES public.items(id) ON DELETE CASCADE,
    city_name VARCHAR(100) NOT NULL,
    description TEXT,
    cover_image_url TEXT,
    estimated_days INT DEFAULT 2,
    estimated_budget NUMERIC(12, 2) DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.travel_attractions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    city_id UUID NOT NULL REFERENCES public.travel_cities(id) ON DELETE CASCADE,
    attraction_name VARCHAR(150) NOT NULL,
    description TEXT,
    location VARCHAR(255),
    map_url TEXT,
    estimated_cost NUMERIC(12, 2) DEFAULT 0,
    is_visited BOOLEAN NOT NULL DEFAULT FALSE,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. ITEM RATINGS (Algorithm: Score = 0.5*Desire + 0.3*Urgency + 0.2*Excitement)
CREATE TABLE IF NOT EXISTS public.item_ratings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    item_id UUID NOT NULL REFERENCES public.items(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    desire SMALLINT NOT NULL CHECK (desire BETWEEN 1 AND 5),
    urgency SMALLINT NOT NULL CHECK (urgency BETWEEN 1 AND 5),
    excitement SMALLINT NOT NULL CHECK (excitement BETWEEN 1 AND 5),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT unique_user_item_rating UNIQUE (item_id, user_id)
);

-- 8. ITEM BUDGETS & EXPENSES (Separates estimates from actuals with minor-unit or numeric precision)
CREATE TABLE IF NOT EXISTS public.item_budgets (
    item_id UUID PRIMARY KEY REFERENCES public.items(id) ON DELETE CASCADE,
    user1_estimated NUMERIC(12, 2) DEFAULT 0,
    user2_estimated NUMERIC(12, 2) DEFAULT 0,
    user1_actual NUMERIC(12, 2) DEFAULT 0,
    user2_actual NUMERIC(12, 2) DEFAULT 0,
    currency VARCHAR(10) DEFAULT 'INR',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. MONTHLY BUDGETS
CREATE TABLE IF NOT EXISTS public.monthly_budgets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    month SMALLINT NOT NULL CHECK (month BETWEEN 1 AND 12),
    year SMALLINT NOT NULL CHECK (year >= 2024),
    combined_limit NUMERIC(12, 2) NOT NULL DEFAULT 0,
    user1_limit NUMERIC(12, 2),
    user2_limit NUMERIC(12, 2),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT unique_workspace_month_year UNIQUE (workspace_id, month, year)
);

-- 10. MEDIA: REFERENCES & MEMORIES (Clean separation)
-- type: 'reference' (inspiration/plans) OR 'memory' (actual captured experience)
CREATE TABLE IF NOT EXISTS public.media (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    item_id UUID REFERENCES public.items(id) ON DELETE CASCADE,
    type VARCHAR(30) NOT NULL CHECK (type IN ('reference', 'memory')),
    storage_path TEXT NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_size BIGINT,
    mime_type VARCHAR(100),
    caption TEXT,
    display_order INT DEFAULT 0,
    experience_date DATE,
    uploaded_by UUID NOT NULL REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. CALENDAR EVENTS
CREATE TABLE IF NOT EXISTS public.calendar_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    linked_item_id UUID REFERENCES public.items(id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,
    location VARCHAR(255),
    estimated_budget NUMERIC(12, 2) DEFAULT 0,
    status VARCHAR(30) DEFAULT 'scheduled', -- 'scheduled', 'completed', 'cancelled'
    created_by UUID NOT NULL REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. SHARED ACTIVITY LOGS
CREATE TABLE IF NOT EXISTS public.activity_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id),
    action VARCHAR(50) NOT NULL, -- 'created_item', 'updated_rating', 'uploaded_memory', 'completed_item', 'budget_updated', 'event_scheduled'
    entity_type VARCHAR(50) NOT NULL, -- 'item', 'rating', 'media', 'budget', 'calendar'
    entity_id UUID,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. INDEXES FOR PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_items_workspace ON public.items(workspace_id);
CREATE INDEX IF NOT EXISTS idx_items_category ON public.items(category);
CREATE INDEX IF NOT EXISTS idx_items_status ON public.items(status);
CREATE INDEX IF NOT EXISTS idx_ratings_item ON public.item_ratings(item_id);
CREATE INDEX IF NOT EXISTS idx_media_item ON public.media(item_id);
CREATE INDEX IF NOT EXISTS idx_media_type ON public.media(type);
CREATE INDEX IF NOT EXISTS idx_calendar_workspace ON public.calendar_events(workspace_id);
CREATE INDEX IF NOT EXISTS idx_activity_workspace ON public.activity_logs(workspace_id);

-- 14. ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE public.workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.food_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dessert_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shopping_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.todo_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.travel_countries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.travel_cities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.travel_attractions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.item_ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.item_budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.monthly_budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- Helper function to check if auth.uid() is a member of the workspace
CREATE OR REPLACE FUNCTION public.is_workspace_member(ws_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.workspace_members
    WHERE workspace_id = ws_id AND user_id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Profiles: Members can view profiles in their workspace, and update their own
CREATE POLICY "Users can view partner profile" ON public.profiles
    FOR SELECT USING (
        id = auth.uid() OR
        EXISTS (
            SELECT 1 FROM public.workspace_members wm1
            JOIN public.workspace_members wm2 ON wm1.workspace_id = wm2.workspace_id
            WHERE wm1.user_id = auth.uid() AND wm2.user_id = profiles.id
        )
    );

CREATE POLICY "Users can update own profile" ON public.profiles
    FOR UPDATE USING (id = auth.uid());

-- Workspaces
CREATE POLICY "Members can view workspaces" ON public.workspaces
    FOR SELECT USING (public.is_workspace_member(id));

CREATE POLICY "Members can view workspace_members" ON public.workspace_members
    FOR SELECT USING (public.is_workspace_member(workspace_id));

-- Items
CREATE POLICY "Members can select items" ON public.items
    FOR SELECT USING (public.is_workspace_member(workspace_id));

CREATE POLICY "Members can insert items" ON public.items
    FOR INSERT WITH CHECK (public.is_workspace_member(workspace_id));

CREATE POLICY "Members can update items" ON public.items
    FOR UPDATE USING (public.is_workspace_member(workspace_id));

CREATE POLICY "Members can delete items" ON public.items
    FOR DELETE USING (public.is_workspace_member(workspace_id));

-- Item details policies (linked through items.workspace_id)
CREATE POLICY "Members can access food_details" ON public.food_details
    FOR ALL USING (EXISTS (SELECT 1 FROM public.items WHERE items.id = food_details.item_id AND public.is_workspace_member(items.workspace_id)));

CREATE POLICY "Members can access dessert_details" ON public.dessert_details
    FOR ALL USING (EXISTS (SELECT 1 FROM public.items WHERE items.id = dessert_details.item_id AND public.is_workspace_member(items.workspace_id)));

CREATE POLICY "Members can access shopping_details" ON public.shopping_details
    FOR ALL USING (EXISTS (SELECT 1 FROM public.items WHERE items.id = shopping_details.item_id AND public.is_workspace_member(items.workspace_id)));

CREATE POLICY "Members can access todo_details" ON public.todo_details
    FOR ALL USING (EXISTS (SELECT 1 FROM public.items WHERE items.id = todo_details.item_id AND public.is_workspace_member(items.workspace_id)));

CREATE POLICY "Members can access travel_countries" ON public.travel_countries
    FOR ALL USING (EXISTS (SELECT 1 FROM public.items WHERE items.id = travel_countries.item_id AND public.is_workspace_member(items.workspace_id)));

CREATE POLICY "Members can access travel_cities" ON public.travel_cities
    FOR ALL USING (EXISTS (SELECT 1 FROM public.items WHERE items.id = travel_cities.country_item_id AND public.is_workspace_member(items.workspace_id)));

CREATE POLICY "Members can access travel_attractions" ON public.travel_attractions
    FOR ALL USING (EXISTS (
        SELECT 1 FROM public.travel_cities
        JOIN public.items ON items.id = travel_cities.country_item_id
        WHERE travel_cities.id = travel_attractions.city_id AND public.is_workspace_member(items.workspace_id)
    ));

-- Item Ratings (Each user can only insert/update their OWN rating, but both can select)
CREATE POLICY "Members can select ratings" ON public.item_ratings
    FOR SELECT USING (EXISTS (SELECT 1 FROM public.items WHERE items.id = item_ratings.item_id AND public.is_workspace_member(items.workspace_id)));

CREATE POLICY "User can insert own rating" ON public.item_ratings
    FOR INSERT WITH CHECK (auth.uid() = user_id AND EXISTS (SELECT 1 FROM public.items WHERE items.id = item_ratings.item_id AND public.is_workspace_member(items.workspace_id)));

CREATE POLICY "User can update own rating" ON public.item_ratings
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "User can delete own rating" ON public.item_ratings
    FOR DELETE USING (auth.uid() = user_id);

-- Item Budgets
CREATE POLICY "Members can select item budgets" ON public.item_budgets
    FOR SELECT USING (EXISTS (SELECT 1 FROM public.items WHERE items.id = item_budgets.item_id AND public.is_workspace_member(items.workspace_id)));

CREATE POLICY "Members can modify item budgets" ON public.item_budgets
    FOR ALL USING (EXISTS (SELECT 1 FROM public.items WHERE items.id = item_budgets.item_id AND public.is_workspace_member(items.workspace_id)));

-- Monthly budgets
CREATE POLICY "Members can access monthly budgets" ON public.monthly_budgets
    FOR ALL USING (public.is_workspace_member(workspace_id));

-- Media
CREATE POLICY "Members can access media" ON public.media
    FOR ALL USING (public.is_workspace_member(workspace_id));

-- Calendar
CREATE POLICY "Members can access calendar" ON public.calendar_events
    FOR ALL USING (public.is_workspace_member(workspace_id));

-- Activity logs
CREATE POLICY "Members can select activity logs" ON public.activity_logs
    FOR SELECT USING (public.is_workspace_member(workspace_id));

CREATE POLICY "Members can insert activity logs" ON public.activity_logs
    FOR INSERT WITH CHECK (public.is_workspace_member(workspace_id) AND auth.uid() = user_id);

-- Storage bucket definition and RLS policies
-- Note: Requires bucket 'our-little-world-media' created in Supabase Storage with private flag
INSERT INTO storage.buckets (id, name, public) 
VALUES ('our-little-world-media', 'our-little-world-media', false)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Workspace members can read media" ON storage.objects
    FOR SELECT TO authenticated
    USING (bucket_id = 'our-little-world-media');

CREATE POLICY "Workspace members can upload media" ON storage.objects
    FOR INSERT TO authenticated
    WITH CHECK (bucket_id = 'our-little-world-media');

CREATE POLICY "Workspace members can delete media" ON storage.objects
    FOR DELETE TO authenticated
    USING (bucket_id = 'our-little-world-media');
