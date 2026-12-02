-- ==============================================================================
-- OUR LITTLE WORLD: Phase 2 Enhancements — PostgreSQL Schema & Strict RLS
-- ==============================================================================

-- 1. ADD GEOGRAPHICAL COORDINATES TO ITEMS, CITIES & ATTRACTIONS (World Map)
ALTER TABLE public.items
    ADD COLUMN IF NOT EXISTS lat DOUBLE PRECISION,
    ADD COLUMN IF NOT EXISTS lng DOUBLE PRECISION;

ALTER TABLE public.travel_countries
    ADD COLUMN IF NOT EXISTS lat DOUBLE PRECISION,
    ADD COLUMN IF NOT EXISTS lng DOUBLE PRECISION;

ALTER TABLE public.travel_cities
    ADD COLUMN IF NOT EXISTS lat DOUBLE PRECISION,
    ADD COLUMN IF NOT EXISTS lng DOUBLE PRECISION;

ALTER TABLE public.travel_attractions
    ADD COLUMN IF NOT EXISTS lat DOUBLE PRECISION,
    ADD COLUMN IF NOT EXISTS lng DOUBLE PRECISION;

-- 2. SECRET SURPRISES (STRICT OWNER-ONLY VISIBILITY AT DB LEVEL)
CREATE TABLE IF NOT EXISTS public.surprises (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    created_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    target_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    target_date DATE,
    budget NUMERIC(12, 2),
    currency VARCHAR(10) DEFAULT 'INR',
    notes TEXT,
    tasks JSONB NOT NULL DEFAULT '[]'::jsonb,
    status VARCHAR(30) NOT NULL DEFAULT 'planning' CHECK (status IN ('planning', 'in_progress', 'ready', 'revealed')),
    is_revealed BOOLEAN NOT NULL DEFAULT FALSE,
    revealed_at TIMESTAMPTZ,
    cover_image_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.surprise_journal (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    surprise_id UUID NOT NULL REFERENCES public.surprises(id) ON DELETE CASCADE,
    created_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    image_url TEXT,
    milestone VARCHAR(120),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.surprises ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.surprise_journal ENABLE ROW LEVEL SECURITY;

-- Owner-only RLS: target partner CANNOT query surprises or journal entries
CREATE POLICY "Owner only access surprises" ON public.surprises
    FOR ALL USING (auth.uid() = created_by)
    WITH CHECK (auth.uid() = created_by AND public.is_workspace_member(workspace_id));

CREATE POLICY "Owner only access surprise_journal" ON public.surprise_journal
    FOR ALL USING (
        auth.uid() = created_by
        AND EXISTS (
            SELECT 1 FROM public.surprises s
            WHERE s.id = surprise_journal.surprise_id AND s.created_by = auth.uid()
        )
    )
    WITH CHECK (auth.uid() = created_by);

-- 3. BIRTHDAY DIARIES
CREATE TABLE IF NOT EXISTS public.birthday_entries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    subject_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    year SMALLINT NOT NULL,
    birthday_date DATE,
    title VARCHAR(255) NOT NULL,
    letter TEXT,
    celebration_details TEXT,
    gifts_given TEXT,
    gifts_received TEXT,
    favorite_moments TEXT,
    photos JSONB NOT NULL DEFAULT '[]'::jsonb,
    expenditure NUMERIC(12, 2),
    is_private BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.birthday_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members access non-private birthday entries or own" ON public.birthday_entries
    FOR SELECT USING (
        public.is_workspace_member(workspace_id)
        AND (NOT is_private OR auth.uid() = created_by)
    );

CREATE POLICY "Members insert birthday entries" ON public.birthday_entries
    FOR INSERT WITH CHECK (public.is_workspace_member(workspace_id) AND auth.uid() = created_by);

CREATE POLICY "Members update birthday entries" ON public.birthday_entries
    FOR UPDATE USING (public.is_workspace_member(workspace_id) AND (NOT is_private OR auth.uid() = created_by));

CREATE POLICY "Owner delete birthday entries" ON public.birthday_entries
    FOR DELETE USING (public.is_workspace_member(workspace_id) AND auth.uid() = created_by);

-- 4. LITTLE LOVE NOTES (Supports server-enforced scheduled reveal)
CREATE TABLE IF NOT EXISTS public.love_notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title VARCHAR(255),
    content TEXT NOT NULL,
    image_url TEXT,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    is_favourited BOOLEAN NOT NULL DEFAULT FALSE,
    is_archived BOOLEAN NOT NULL DEFAULT FALSE,
    scheduled_reveal_at TIMESTAMPTZ,
    is_revealed BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.love_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "View own or revealed partner love notes" ON public.love_notes
    FOR SELECT USING (
        public.is_workspace_member(workspace_id)
        AND (
            auth.uid() = author_id
            OR scheduled_reveal_at IS NULL
            OR scheduled_reveal_at <= NOW()
        )
    );

CREATE POLICY "Author insert love notes" ON public.love_notes
    FOR INSERT WITH CHECK (public.is_workspace_member(workspace_id) AND auth.uid() = author_id);

CREATE POLICY "Members update visible love notes" ON public.love_notes
    FOR UPDATE USING (
        public.is_workspace_member(workspace_id)
        AND (
            auth.uid() = author_id
            OR scheduled_reveal_at IS NULL
            OR scheduled_reveal_at <= NOW()
        )
    );

CREATE POLICY "Author delete love notes" ON public.love_notes
    FOR DELETE USING (public.is_workspace_member(workspace_id) AND auth.uid() = author_id);

-- 5. SCRAPBOOK STICKY NOTES BOARD (CORKBOARD)
CREATE TABLE IF NOT EXISTS public.sticky_notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    content TEXT NOT NULL DEFAULT '',
    color VARCHAR(30) NOT NULL DEFAULT '#FFF9C4',
    text_color VARCHAR(30) NOT NULL DEFAULT '#5D4037',
    x DOUBLE PRECISION NOT NULL DEFAULT 40,
    y DOUBLE PRECISION NOT NULL DEFAULT 40,
    rotation DOUBLE PRECISION NOT NULL DEFAULT 0,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    deleted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.sticky_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members manage sticky notes" ON public.sticky_notes
    FOR ALL USING (public.is_workspace_member(workspace_id))
    WITH CHECK (public.is_workspace_member(workspace_id));

-- 6. OUR BUSINESS CORNER (OPTIONAL / ACTIVATABLE MODULE)
CREATE TABLE IF NOT EXISTS public.business_ideas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    created_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    business_name VARCHAR(255) NOT NULL,
    industry VARCHAR(120),
    description TEXT NOT NULL,
    problem_solved TEXT,
    target_audience TEXT,
    estimated_investment NUMERIC(12, 2),
    estimated_revenue NUMERIC(12, 2),
    research_links JSONB NOT NULL DEFAULT '[]'::jsonb,
    tasks JSONB NOT NULL DEFAULT '[]'::jsonb,
    status VARCHAR(30) NOT NULL DEFAULT 'idea' CHECK (status IN ('idea', 'researching', 'planning', 'launched', 'paused', 'abandoned')),
    notes TEXT,
    cover_image_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.business_ideas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members manage business ideas" ON public.business_ideas
    FOR ALL USING (public.is_workspace_member(workspace_id))
    WITH CHECK (public.is_workspace_member(workspace_id));

-- 7. GLOW-UP JOURNEY (PRIVATE PER USER UNLESS SHARED)
CREATE TABLE IF NOT EXISTS public.glow_up_profiles (
    user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    workouts JSONB NOT NULL DEFAULT '[]'::jsonb,
    food_logs JSONB NOT NULL DEFAULT '[]'::jsonb,
    habits JSONB NOT NULL DEFAULT '[]'::jsonb,
    goals JSONB NOT NULL DEFAULT '[]'::jsonb,
    progress_notes JSONB NOT NULL DEFAULT '[]'::jsonb,
    shared_with_partner BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.glow_up_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owner or explicitly shared partner can read glow_up" ON public.glow_up_profiles
    FOR SELECT USING (
        auth.uid() = user_id
        OR (shared_with_partner = TRUE AND public.is_workspace_member(workspace_id))
    );

CREATE POLICY "Owner only can write glow_up" ON public.glow_up_profiles
    FOR ALL USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id AND public.is_workspace_member(workspace_id));

-- 8. REEL COLLECTION (MAX 10 REELS PER ITEM OR EVENT ENFORCED IN DB)
CREATE TABLE IF NOT EXISTS public.reel_links (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    url TEXT NOT NULL,
    platform VARCHAR(30) NOT NULL CHECK (platform IN ('instagram', 'youtube', 'tiktok', 'other')),
    title VARCHAR(255),
    note TEXT,
    saved_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    linked_item_id UUID REFERENCES public.items(id) ON DELETE CASCADE,
    linked_event_id UUID REFERENCES public.calendar_events(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT reel_single_target CHECK (linked_item_id IS NOT NULL OR linked_event_id IS NOT NULL)
);

ALTER TABLE public.reel_links ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members manage reel_links" ON public.reel_links
    FOR ALL USING (public.is_workspace_member(workspace_id))
    WITH CHECK (public.is_workspace_member(workspace_id));

-- Trigger enforcing max 10 reels per linked_item_id or linked_event_id
CREATE OR REPLACE FUNCTION public.enforce_max_reels_per_target()
RETURNS TRIGGER AS $$
DECLARE
    current_count INT;
BEGIN
    IF NEW.linked_item_id IS NOT NULL THEN
        SELECT COUNT(*) INTO current_count
        FROM public.reel_links
        WHERE linked_item_id = NEW.linked_item_id;
        IF current_count >= 10 THEN
            RAISE EXCEPTION 'Maximum of 10 reel links allowed per wishlist item';
        END IF;
    END IF;

    IF NEW.linked_event_id IS NOT NULL THEN
        SELECT COUNT(*) INTO current_count
        FROM public.reel_links
        WHERE linked_event_id = NEW.linked_event_id;
        IF current_count >= 10 THEN
            RAISE EXCEPTION 'Maximum of 10 reel links allowed per calendar event';
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_enforce_max_reels ON public.reel_links;
CREATE TRIGGER trg_enforce_max_reels
    BEFORE INSERT ON public.reel_links
    FOR EACH ROW EXECUTE FUNCTION public.enforce_max_reels_per_target();

-- 9. SOFT DELETE SUPPORT FOR MEDIA (30-DAY RETENTION WINDOW)
ALTER TABLE public.media
    ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;

-- 10. INDEXES
CREATE INDEX IF NOT EXISTS idx_surprises_owner ON public.surprises(created_by);
CREATE INDEX IF NOT EXISTS idx_love_notes_workspace ON public.love_notes(workspace_id);
CREATE INDEX IF NOT EXISTS idx_sticky_notes_workspace ON public.sticky_notes(workspace_id);
CREATE INDEX IF NOT EXISTS idx_business_ideas_workspace ON public.business_ideas(workspace_id);
CREATE INDEX IF NOT EXISTS idx_reel_links_item ON public.reel_links(linked_item_id);
CREATE INDEX IF NOT EXISTS idx_reel_links_event ON public.reel_links(linked_event_id);
