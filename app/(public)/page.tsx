import { Suspense } from 'react'
import { ArrowRight, Zap, Shield, Search } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { JobCard } from '@/components/features/jobs/JobCard'
import { JobSearch } from '@/components/features/jobs/JobSearch'
import { createClient } from '@/lib/supabase/server'
import type { JobWithCompany } from '@/lib/types/database'

interface PageProps {
  searchParams: Promise<{ q?: string; work_type?: string }>
}

async function JobList({ q, workType }: { q: string; workType: string }) {
  const supabase = await createClient()

  let query = supabase
    .from('jobs')
    .select(`
      id, company_id, title, description, requirements, location, work_type,
      salary_min, salary_max, duration, is_published, deadline, created_at, updated_at,
      companies:company_id (
        id, name, logo_url, industry
      )
    `)
    .eq('is_published', true)
    .order('created_at', { ascending: false })
    .limit(30)

  if (q) {
    query = query.or(`title.ilike.%${q}%,description.ilike.%${q}%`)
  }
  if (workType) {
    query = query.eq('work_type', workType)
  }

  const { data: jobs, error } = await query

  if (error) {
    return (
      <p className="text-center text-muted-foreground py-12">
        求人の取得中にエラーが発生しました。
      </p>
    )
  }

  if (!jobs || jobs.length === 0) {
    return (
      <div className="text-center py-16">
        <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground text-lg font-medium">該当する求人が見つかりませんでした</p>
        <p className="text-muted-foreground text-sm mt-1">検索条件を変えてお試しください</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {(jobs as unknown as JobWithCompany[]).map((job) => (
        <JobCard key={job.id} job={job} />
      ))}
    </div>
  )
}

export default async function HomePage({ searchParams }: PageProps) {
  const params = await searchParams
  const q = params.q ?? ''
  const workType = params.work_type ?? ''

  const supabase = await createClient()
  const [{ count: jobCount }, { count: companyCount }] = await Promise.all([
    supabase.from('jobs').select('*', { count: 'exact', head: true }).eq('is_published', true),
    supabase.from('companies').select('*', { count: 'exact', head: true }),
  ])

  return (
    <>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-primary/5 border-b">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary mb-6">
              <Zap className="h-3 w-3" />
              長期インターン特化型プラットフォーム
            </div>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl leading-tight mb-6">
              あなたのキャリアを、
              <br />
              <span className="text-primary">今すぐ</span>始めよう
            </h1>
            <p className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto">
              厳選された優良企業の長期インターン求人を検索・応募。
              実務経験を積みながら、本物のキャリアを築く第一歩。
            </p>

            <div className="flex items-center justify-center gap-8 mb-10 text-sm">
              <div className="text-center">
                <div className="text-2xl font-bold text-foreground">{jobCount ?? 0}</div>
                <div className="text-muted-foreground">掲載中の求人</div>
              </div>
              <div className="w-px h-8 bg-border" />
              <div className="text-center">
                <div className="text-2xl font-bold text-foreground">{companyCount ?? 0}</div>
                <div className="text-muted-foreground">参加企業数</div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Button size="lg" asChild className="w-full sm:w-auto">
                <Link href="/auth/signup" className="flex items-center gap-2">
                  無料で始める
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild className="w-full sm:w-auto">
                <Link href="#jobs">求人を見る</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="bg-muted/30 border-b">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Search,
                title: '厳選求人のみ掲載',
                description: '審査を通過した優良企業の求人のみ。質の高いマッチングを実現。',
              },
              {
                icon: Shield,
                title: '安心・安全',
                description: '企業は招待制で登録。詐欺・悪質な求人から学生を守る仕組み。',
              },
              {
                icon: Zap,
                title: 'スムーズな応募',
                description: 'プロフィール登録後、ワンクリックで応募。面倒な手続き不要。',
              },
            ].map((feature) => (
              <div key={feature.title} className="flex flex-col gap-3 p-6 rounded-xl bg-background border">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <feature.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-semibold">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Job Listing */}
      <section id="jobs" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-2">求人一覧</h2>
          <p className="text-muted-foreground text-sm">
            {q || workType ? '検索結果' : 'すべての公開求人'}
          </p>
        </div>

        <div className="mb-6">
          <Suspense>
            <JobSearch />
          </Suspense>
        </div>

        <Suspense
          fallback={
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-48 rounded-xl bg-muted animate-pulse" />
              ))}
            </div>
          }
        >
          <JobList q={q} workType={workType} />
        </Suspense>
      </section>
    </>
  )
}
