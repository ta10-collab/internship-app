-- ============================================================
-- 長期インターン採用プラットフォーム スキーマ定義
-- Supabase SQL Editor でこのファイルを実行してください
-- ============================================================

-- ----------------------------------------------------------------
-- 1. profiles テーブル
--    auth.users と 1:1 対応。ロール管理の中心。
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID        REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  role        TEXT        NOT NULL DEFAULT 'student'
                          CHECK (role IN ('admin', 'company', 'student')),
  full_name   TEXT,
  email       TEXT,
  avatar_url  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.profiles IS 'auth.users を拡張した公開プロフィール。role で Admin/Company/Student を管理。';

-- ----------------------------------------------------------------
-- 2. companies テーブル
--    企業プロフィール。profiles と 1:1 対応（company ロールのみ）。
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.companies (
  id             UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  profile_id     UUID        REFERENCES public.profiles(id) ON DELETE CASCADE UNIQUE NOT NULL,
  name           TEXT        NOT NULL,
  description    TEXT,
  website        TEXT,
  industry       TEXT,
  logo_url       TEXT,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.companies IS '企業情報。招待で登録した company ロールユーザーのみ持つ。';

-- ----------------------------------------------------------------
-- 3. jobs テーブル
--    求人票。companies と 1:N。
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.jobs (
  id            UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id    UUID        REFERENCES public.companies(id) ON DELETE CASCADE NOT NULL,
  title         TEXT        NOT NULL,
  description   TEXT        NOT NULL,
  requirements  TEXT,
  location      TEXT,
  work_type     TEXT        CHECK (work_type IN ('remote', 'onsite', 'hybrid')),
  salary_min    INTEGER,
  salary_max    INTEGER,
  duration      TEXT,
  is_published  BOOLEAN     NOT NULL DEFAULT FALSE,
  deadline      DATE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.jobs IS '求人票。is_published=true のものだけ学生に公開。';

-- ----------------------------------------------------------------
-- 4. applications テーブル
--    学生の応募。jobs と profiles(student) の中間テーブル。
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.applications (
  id          UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  job_id      UUID        REFERENCES public.jobs(id) ON DELETE CASCADE NOT NULL,
  student_id  UUID        REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  status      TEXT        NOT NULL DEFAULT 'pending'
              CHECK (status IN ('pending', 'reviewing', 'interview', 'offered', 'rejected', 'withdrawn')),
  message     TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(job_id, student_id)
);

COMMENT ON TABLE public.applications IS '学生の応募。同じ求人への重複応募を UNIQUE 制約で防止。';

-- ----------------------------------------------------------------
-- 5. updated_at 自動更新トリガー関数
-- ----------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER set_companies_updated_at
  BEFORE UPDATE ON public.companies
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER set_jobs_updated_at
  BEFORE UPDATE ON public.jobs
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER set_applications_updated_at
  BEFORE UPDATE ON public.applications
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------
-- 6. auth.users 作成時に profiles を自動生成するトリガー
--    招待メールから登録した企業は metadata.role='company' が付与される。
--    通常のサインアップ（学生）は role='student'。
-- ----------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, role, email, full_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'role', 'student'),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1))
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ----------------------------------------------------------------
-- 7. パフォーマンス用インデックス
-- ----------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_jobs_company_id       ON public.jobs(company_id);
CREATE INDEX IF NOT EXISTS idx_jobs_is_published     ON public.jobs(is_published);
CREATE INDEX IF NOT EXISTS idx_applications_job_id   ON public.applications(job_id);
CREATE INDEX IF NOT EXISTS idx_applications_student  ON public.applications(student_id);
CREATE INDEX IF NOT EXISTS idx_companies_profile_id  ON public.companies(profile_id);
