-- ==============================================================================
-- OUR LITTLE WORLD: Phase 3 — Rich Memories, Expenditure Tracking & Map Places
-- ==============================================================================

-- 1. EXTEND ITEMS FOR LIGHTWEIGHT MAP PLACES & GOOGLE PLACE DEDUPLICATION
ALTER TABLE public.items
    ADD COLUMN IF NOT EXISTS google_place_id VARCHAR(255),
    ADD COLUMN IF NOT EXISTS formatted_address TEXT,
    ADD COLUMN IF NOT EXISTS parent_destination_id UUID REFERENCES public.items(id) ON DELETE SET NULL;

-- Allow 'unclassified' as initial category for places added directly from Our World Map
ALTER TABLE public.items
    ALTER COLUMN category SET DEFAULT 'unclassified';

CREATE INDEX IF NOT EXISTS idx_items_google_place_id ON public.items(google_place_id);

-- 2. MULTIMEDIA MEMORIES & ATTACHMENTS (Media binaries stay in private Storage bucket)
CREATE TABLE IF NOT EXISTS public.memory_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    title VARCHAR(255),
    caption TEXT,
    experience_date DATE NOT NULL DEFAULT CURRENT_DATE,
    location VARCHAR(255),
    associated_people JSONB NOT NULL DEFAULT '[]'::jsonb,
    category VARCHAR(50),
    tags JSONB NOT NULL DEFAULT '[]'::jsonb,
    linked_item_id UUID REFERENCES public.items(id) ON DELETE SET NULL,
    linked_event_id UUID REFERENCES public.calendar_events(id) ON DELETE SET NULL,
    linked_birthday_id UUID REFERENCES public.birthday_entries(id) ON DELETE SET NULL,
    uploaded_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.memory_attachments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    memory_id UUID NOT NULL REFERENCES public.memory_records(id) ON DELETE CASCADE,
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    storage_path TEXT NOT NULL,
    thumbnail_storage_path TEXT,
    file_name VARCHAR(255) NOT NULL,
    file_size BIGINT,
    mime_type VARCHAR(100) NOT NULL,
    media_kind VARCHAR(20) NOT NULL CHECK (media_kind IN ('image', 'video', 'audio')),
    display_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.memory_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memory_attachments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members manage memory_records" ON public.memory_records
    FOR ALL USING (public.is_workspace_member(workspace_id))
    WITH CHECK (public.is_workspace_member(workspace_id));

CREATE POLICY "Members manage memory_attachments" ON public.memory_attachments
    FOR ALL USING (public.is_workspace_member(workspace_id))
    WITH CHECK (public.is_workspace_member(workspace_id));

-- 3. ACTUAL EXPENDITURE TRACKING (Integrated with Budget, Items & Memories without duplication)
CREATE TABLE IF NOT EXISTS public.expenses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    user1_paid NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (user1_paid >= 0),
    user2_paid NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (user2_paid >= 0),
    amount NUMERIC(12, 2) GENERATED ALWAYS AS (user1_paid + user2_paid) STORED,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    paid_by VARCHAR(20) NOT NULL DEFAULT 'split' CHECK (paid_by IN ('user1', 'user2', 'split')),
    expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
    category VARCHAR(50) NOT NULL DEFAULT 'other',
    linked_memory_id UUID REFERENCES public.memory_records(id) ON DELETE SET NULL,
    linked_item_id UUID REFERENCES public.items(id) ON DELETE SET NULL,
    linked_event_id UUID REFERENCES public.calendar_events(id) ON DELETE SET NULL,
    receipt_storage_path TEXT,
    description TEXT,
    created_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members manage expenses" ON public.expenses
    FOR ALL USING (public.is_workspace_member(workspace_id))
    WITH CHECK (public.is_workspace_member(workspace_id));

-- 4. STORAGE QUOTA CHECK HELPER (500 MB default per workspace)
CREATE OR REPLACE FUNCTION public.check_workspace_storage_quota(ws_id UUID, incoming_bytes BIGINT)
RETURNS BOOLEAN AS $$
DECLARE
    used_bytes BIGINT;
    quota_bytes BIGINT := 524288000; -- 500 MB
BEGIN
    SELECT COALESCE(SUM(file_size), 0) INTO used_bytes
    FROM public.memory_attachments
    WHERE workspace_id = ws_id;
    RETURN (used_bytes + COALESCE(incoming_bytes, 0)) <= quota_bytes;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Indexes
CREATE INDEX IF NOT EXISTS idx_memory_records_workspace ON public.memory_records(workspace_id);
CREATE INDEX IF NOT EXISTS idx_memory_records_item ON public.memory_records(linked_item_id);
CREATE INDEX IF NOT EXISTS idx_memory_attachments_memory ON public.memory_attachments(memory_id);
CREATE INDEX IF NOT EXISTS idx_expenses_workspace ON public.expenses(workspace_id);
CREATE INDEX IF NOT EXISTS idx_expenses_item ON public.expenses(linked_item_id);
CREATE INDEX IF NOT EXISTS idx_expenses_memory ON public.expenses(linked_memory_id);
