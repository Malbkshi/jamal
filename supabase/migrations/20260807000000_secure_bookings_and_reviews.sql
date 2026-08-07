-- Locks down data that was previously readable and writable by anyone holding
-- the anon key (which ships to every browser), and creates the tables the app
-- queries but that were never defined in a migration.
--
-- Before this migration `bookings` had "USING (true)" policies for SELECT,
-- UPDATE and DELETE plus GRANT ALL TO anon, so any visitor could dump, edit,
-- or delete every customer's name, phone number and email.

-- ---------------------------------------------------------------------------
-- Admin roster: the single source of truth for "who is staff".
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_users (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'editor')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- SECURITY DEFINER so the check itself does not recurse through RLS.
CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()
    );
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.admin_users WHERE user_id = auth.uid() AND role = 'admin'
    );
$$;

DROP POLICY IF EXISTS "Staff read own admin row" ON public.admin_users;
CREATE POLICY "Staff read own admin row" ON public.admin_users
    FOR SELECT TO authenticated
    USING (user_id = auth.uid());

REVOKE ALL ON public.admin_users FROM anon;
GRANT SELECT ON public.admin_users TO authenticated;

-- ---------------------------------------------------------------------------
-- Bookings: visitors may create one; only staff may read or change them.
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Enable read access for all users" ON public.bookings;
DROP POLICY IF EXISTS "Enable insert for all users" ON public.bookings;
DROP POLICY IF EXISTS "Enable update for all users" ON public.bookings;
DROP POLICY IF EXISTS "Enable delete for all users" ON public.bookings;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON public.bookings;
DROP POLICY IF EXISTS "Enable update for authenticated users only" ON public.bookings;
DROP POLICY IF EXISTS "Enable delete for authenticated users only" ON public.bookings;
DROP POLICY IF EXISTS "Public read access" ON public.bookings;
DROP POLICY IF EXISTS "Authenticated users can insert" ON public.bookings;
DROP POLICY IF EXISTS "Authenticated users can update" ON public.bookings;
DROP POLICY IF EXISTS "Authenticated users can delete" ON public.bookings;

ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone may request a booking" ON public.bookings
    FOR INSERT TO anon, authenticated
    WITH CHECK (status = 'pending');

CREATE POLICY "Staff read bookings" ON public.bookings
    FOR SELECT TO authenticated
    USING (public.is_staff());

CREATE POLICY "Staff update bookings" ON public.bookings
    FOR UPDATE TO authenticated
    USING (public.is_staff())
    WITH CHECK (public.is_staff());

CREATE POLICY "Staff delete bookings" ON public.bookings
    FOR DELETE TO authenticated
    USING (public.is_admin());

REVOKE ALL ON public.bookings FROM anon;
GRANT INSERT ON public.bookings TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bookings TO authenticated;

-- Booking status lookups now run server-side through this function, so a
-- visitor can only see their own bookings and never enumerate the table.
CREATE OR REPLACE FUNCTION public.find_bookings(contact TEXT)
RETURNS TABLE (
    id UUID,
    service_id TEXT,
    booking_date DATE,
    booking_time TEXT,
    status TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT b.id, b.service_id, b.booking_date, b.booking_time::TEXT,
           b.status, b.notes, b.created_at
    FROM public.bookings b
    WHERE length(trim(contact)) >= 6
      AND (b.phone_number = trim(contact) OR lower(b.email) = lower(trim(contact)))
    ORDER BY b.created_at DESC
    LIMIT 25;
$$;

GRANT EXECUTE ON FUNCTION public.find_bookings(TEXT) TO anon, authenticated;

-- ---------------------------------------------------------------------------
-- Reviews: queried by the app but never created by a migration.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    review TEXT NOT NULL,
    response TEXT,
    approved BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read approved reviews" ON public.reviews;
CREATE POLICY "Public read approved reviews" ON public.reviews
    FOR SELECT TO anon, authenticated
    USING (approved OR public.is_staff());

DROP POLICY IF EXISTS "Anyone may submit a review" ON public.reviews;
CREATE POLICY "Anyone may submit a review" ON public.reviews
    FOR INSERT TO anon, authenticated
    WITH CHECK (approved = FALSE AND response IS NULL);

DROP POLICY IF EXISTS "Staff manage reviews" ON public.reviews;
CREATE POLICY "Staff manage reviews" ON public.reviews
    FOR UPDATE TO authenticated
    USING (public.is_staff())
    WITH CHECK (public.is_staff());

DROP POLICY IF EXISTS "Staff delete reviews" ON public.reviews;
CREATE POLICY "Staff delete reviews" ON public.reviews
    FOR DELETE TO authenticated
    USING (public.is_staff());

REVOKE ALL ON public.reviews FROM anon;
GRANT SELECT, INSERT ON public.reviews TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.reviews TO authenticated;

CREATE INDEX IF NOT EXISTS reviews_created_at_idx ON public.reviews (created_at DESC);

-- ---------------------------------------------------------------------------
-- Services: tighten writes to staff (reads stay public).
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Authenticated users can insert" ON public.services;
DROP POLICY IF EXISTS "Authenticated users can update" ON public.services;
DROP POLICY IF EXISTS "Authenticated users can delete" ON public.services;

CREATE POLICY "Staff write services" ON public.services
    FOR ALL TO authenticated
    USING (public.is_staff())
    WITH CHECK (public.is_staff());
