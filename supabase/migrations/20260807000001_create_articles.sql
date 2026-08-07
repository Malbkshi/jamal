-- News/magazine articles.
--
-- Reads are public but limited to published rows; only staff may write.
-- Drafts and future-dated posts stay invisible to anonymous visitors.

CREATE TABLE IF NOT EXISTS public.articles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    excerpt TEXT NOT NULL DEFAULT '',
    body TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL DEFAULT 'skincare'
        CHECK (category IN ('skincare', 'makeup', 'ingredients', 'reviews', 'treatments', 'trends')),
    cover_image TEXT NOT NULL DEFAULT '/images/services/cleaning.png',
    author TEXT NOT NULL DEFAULT 'تحرير مركز منال الجمال',
    read_minutes SMALLINT NOT NULL DEFAULT 4 CHECK (read_minutes > 0),
    featured BOOLEAN NOT NULL DEFAULT FALSE,
    published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS articles_published_at_idx ON public.articles (published_at DESC);
CREATE INDEX IF NOT EXISTS articles_category_idx ON public.articles (category, published_at DESC);
CREATE INDEX IF NOT EXISTS articles_featured_idx ON public.articles (featured) WHERE featured;

-- Arabic-aware full text search over title + excerpt + body.
CREATE INDEX IF NOT EXISTS articles_search_idx ON public.articles
    USING GIN (to_tsvector('simple', coalesce(title, '') || ' ' || coalesce(excerpt, '') || ' ' || coalesce(body, '')));

ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read published articles" ON public.articles;
CREATE POLICY "Public read published articles" ON public.articles
    FOR SELECT TO anon, authenticated
    USING (published_at <= NOW() OR public.is_staff());

DROP POLICY IF EXISTS "Staff write articles" ON public.articles;
CREATE POLICY "Staff write articles" ON public.articles
    FOR ALL TO authenticated
    USING (public.is_staff())
    WITH CHECK (public.is_staff());

REVOKE ALL ON public.articles FROM anon;
GRANT SELECT ON public.articles TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.articles TO authenticated;

-- Keep updated_at honest.
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS articles_set_updated_at ON public.articles;
CREATE TRIGGER articles_set_updated_at
    BEFORE UPDATE ON public.articles
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();
