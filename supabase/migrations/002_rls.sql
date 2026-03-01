-- ============================================================
-- Row Level Security (RLS) ポリシー定義
-- 001_schema.sql を実行した後に、このファイルを実行してください
-- ============================================================

-- ----------------------------------------------------------------
-- RLS を有効化（全テーブル）
-- ----------------------------------------------------------------
ALTER TABLE public.profiles    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.companies   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------
-- ヘルパー関数: 現在のユーザーのロールを取得
-- SECURITY DEFINER で実行することで再帰的 RLS を回避
-- ----------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS TEXT AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION public.get_my_company_id()
RETURNS UUID AS $$
  SELECT id FROM public.companies WHERE profile_id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ================================================================
-- profiles ポリシー
-- ================================================================

-- 自分自身のプロフィールは常に閲覧可能
CREATE POLICY "profiles_select_own"
  ON public.profiles FOR SELECT
  USING (id = auth.uid());

-- Admin は全プロフィールを閲覧可能
CREATE POLICY "profiles_select_admin"
  ON public.profiles FOR SELECT
  USING (public.get_my_role() = 'admin');

-- Company は学生プロフィールを閲覧可能（応募者確認のため）
CREATE POLICY "profiles_select_company_view_students"
  ON public.profiles FOR SELECT
  USING (
    public.get_my_role() = 'company'
    AND role = 'student'
  );

-- 自分自身のプロフィールのみ更新可能
CREATE POLICY "profiles_update_own"
  ON public.profiles FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- Admin は全プロフィールを更新可能
CREATE POLICY "profiles_update_admin"
  ON public.profiles FOR UPDATE
  USING (public.get_my_role() = 'admin');

-- ================================================================
-- companies ポリシー
-- ================================================================

-- 全員（未ログインも含む）が企業情報を閲覧可能（求人一覧表示のため）
CREATE POLICY "companies_select_public"
  ON public.companies FOR SELECT
  USING (TRUE);

-- 企業は自社情報のみ更新可能
CREATE POLICY "companies_update_own"
  ON public.companies FOR UPDATE
  USING (profile_id = auth.uid())
  WITH CHECK (profile_id = auth.uid());

-- Admin は全企業情報を更新可能
CREATE POLICY "companies_update_admin"
  ON public.companies FOR UPDATE
  USING (public.get_my_role() = 'admin');

-- 企業は自社レコードを INSERT 可能（初回プロフィール登録）
CREATE POLICY "companies_insert_own"
  ON public.companies FOR INSERT
  WITH CHECK (profile_id = auth.uid());

-- Admin は企業レコードを INSERT 可能
CREATE POLICY "companies_insert_admin"
  ON public.companies FOR INSERT
  WITH CHECK (public.get_my_role() = 'admin');

-- Admin のみ企業を削除可能
CREATE POLICY "companies_delete_admin"
  ON public.companies FOR DELETE
  USING (public.get_my_role() = 'admin');

-- ================================================================
-- jobs ポリシー
-- ================================================================

-- 未ログインでも公開求人は閲覧可能
CREATE POLICY "jobs_select_published"
  ON public.jobs FOR SELECT
  USING (is_published = TRUE);

-- 企業は自社の全求人（非公開含む）を閲覧可能
CREATE POLICY "jobs_select_own_company"
  ON public.jobs FOR SELECT
  USING (company_id = public.get_my_company_id());

-- Admin は全求人を閲覧可能
CREATE POLICY "jobs_select_admin"
  ON public.jobs FOR SELECT
  USING (public.get_my_role() = 'admin');

-- 企業は自社求人のみ作成可能
CREATE POLICY "jobs_insert_own_company"
  ON public.jobs FOR INSERT
  WITH CHECK (
    company_id = public.get_my_company_id()
    AND public.get_my_role() = 'company'
  );

-- Admin は全求人を作成可能
CREATE POLICY "jobs_insert_admin"
  ON public.jobs FOR INSERT
  WITH CHECK (public.get_my_role() = 'admin');

-- 企業は自社求人のみ更新可能
CREATE POLICY "jobs_update_own_company"
  ON public.jobs FOR UPDATE
  USING (company_id = public.get_my_company_id())
  WITH CHECK (company_id = public.get_my_company_id());

-- Admin は全求人を更新可能
CREATE POLICY "jobs_update_admin"
  ON public.jobs FOR UPDATE
  USING (public.get_my_role() = 'admin');

-- 企業は自社求人のみ削除可能
CREATE POLICY "jobs_delete_own_company"
  ON public.jobs FOR DELETE
  USING (company_id = public.get_my_company_id());

-- Admin は全求人を削除可能
CREATE POLICY "jobs_delete_admin"
  ON public.jobs FOR DELETE
  USING (public.get_my_role() = 'admin');

-- ================================================================
-- applications ポリシー
-- ================================================================

-- 学生は自分の応募のみ閲覧可能
CREATE POLICY "applications_select_own_student"
  ON public.applications FOR SELECT
  USING (student_id = auth.uid());

-- 企業は自社求人への応募を閲覧可能
CREATE POLICY "applications_select_company"
  ON public.applications FOR SELECT
  USING (
    public.get_my_role() = 'company'
    AND job_id IN (
      SELECT id FROM public.jobs
      WHERE company_id = public.get_my_company_id()
    )
  );

-- Admin は全応募を閲覧可能
CREATE POLICY "applications_select_admin"
  ON public.applications FOR SELECT
  USING (public.get_my_role() = 'admin');

-- 学生のみ応募可能（自分の名前で）
CREATE POLICY "applications_insert_student"
  ON public.applications FOR INSERT
  WITH CHECK (
    student_id = auth.uid()
    AND public.get_my_role() = 'student'
  );

-- 企業は応募ステータスを更新可能（自社求人のみ）
CREATE POLICY "applications_update_company"
  ON public.applications FOR UPDATE
  USING (
    public.get_my_role() = 'company'
    AND job_id IN (
      SELECT id FROM public.jobs
      WHERE company_id = public.get_my_company_id()
    )
  );

-- 学生は自分の応募を取り下げ可能（status='withdrawn' への更新）
CREATE POLICY "applications_update_student_withdraw"
  ON public.applications FOR UPDATE
  USING (
    student_id = auth.uid()
    AND public.get_my_role() = 'student'
  )
  WITH CHECK (
    student_id = auth.uid()
    AND status = 'withdrawn'
  );

-- Admin は全応募を更新可能
CREATE POLICY "applications_update_admin"
  ON public.applications FOR UPDATE
  USING (public.get_my_role() = 'admin');

-- Admin のみ応募を削除可能
CREATE POLICY "applications_delete_admin"
  ON public.applications FOR DELETE
  USING (public.get_my_role() = 'admin');
