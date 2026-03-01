import { notFound } from 'next/navigation'
import { MapPin, Clock, Banknote, Calendar, Building2, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { createClient } from '@/lib/supabase/server'
import type { Metadata } from 'next'
import type { Job, Profile } from '@/lib/types/database'

interface PageProps {
  params: Promise<{ id: string }>
}

interface CompanyData {
  id: string
  name: string
  description: string | null
  website: string | null
  industry: string | null
  logo_url: string | null
}

interface JobDetail extends Pick<Job,
  'id' | 'title' | 'description' | 'requirements' | 'location' | 'work_type' |
  'salary_min' | 'salary_max' | 'duration' | 'deadline'
> {
  companies: CompanyData | null
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params
  const supabase = await createClient()
  const { data } = await supabase
    .from('jobs')
    .select('title, companies:company_id(name)')
    .eq('id', id)
    .single()

  if (!data) return { title: '求人詳細' }
  const job = data as unknown as { title: string; companies: { name: string } | null }
  return {
    title: `${job.title} | ${job.companies?.name ?? ''}`,
  }
}

const workTypeLabel: Record<string, string> = {
  remote: 'リモート',
  onsite: '出社',
  hybrid: 'ハイブリッド',
}

export default async function JobDetailPage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createClient()

  const { data } = await supabase
    .from('jobs')
    .select(`
      id, title, description, requirements, location, work_type,
      salary_min, salary_max, duration, deadline,
      companies:company_id (id, name, description, website, industry, logo_url)
    `)
    .eq('id', id)
    .eq('is_published', true)
    .single()

  if (!data) notFound()

  const job = data as unknown as JobDetail
  const company = job.companies

  const salary =
    job.salary_min && job.salary_max
      ? `月 ${job.salary_min.toLocaleString()}〜${job.salary_max.toLocaleString()}円`
      : job.salary_min
      ? `月 ${job.salary_min.toLocaleString()}円〜`
      : '要相談'

  const { data: { user } } = await supabase.auth.getUser()
  let profile: Pick<Profile, 'role'> | null = null
  if (user) {
    const { data: pd } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    profile = pd as Pick<Profile, 'role'> | null
  }

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        求人一覧に戻る
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
              <Building2 className="h-4 w-4" />
              {company?.name}
            </div>
            <h1 className="text-2xl font-bold mb-3">{job.title}</h1>
            <div className="flex flex-wrap gap-2">
              {job.work_type && (
                <Badge>{workTypeLabel[job.work_type]}</Badge>
              )}
              {company?.industry && (
                <Badge variant="outline">{company.industry}</Badge>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {job.location && (
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="h-4 w-4 text-muted-foreground shrink-0" />
                <span>{job.location}</span>
              </div>
            )}
            {job.duration && (
              <div className="flex items-center gap-2 text-sm">
                <Clock className="h-4 w-4 text-muted-foreground shrink-0" />
                <span>{job.duration}</span>
              </div>
            )}
            <div className="flex items-center gap-2 text-sm">
              <Banknote className="h-4 w-4 text-muted-foreground shrink-0" />
              <span>{salary}</span>
            </div>
            {job.deadline && (
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground shrink-0" />
                <span>締切: {new Date(job.deadline).toLocaleDateString('ja-JP')}</span>
              </div>
            )}
          </div>

          <Separator />

          <div>
            <h2 className="font-semibold mb-3">仕事内容</h2>
            <p className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed">
              {job.description}
            </p>
          </div>

          {job.requirements && (
            <>
              <Separator />
              <div>
                <h2 className="font-semibold mb-3">応募要件</h2>
                <p className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed">
                  {job.requirements}
                </p>
              </div>
            </>
          )}
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-24 rounded-xl border p-6 flex flex-col gap-4">
            <h3 className="font-semibold">この求人に応募する</h3>
            {profile?.role === 'student' ? (
              <Button className="w-full" size="lg">
                応募する
              </Button>
            ) : !user ? (
              <div className="flex flex-col gap-2">
                <Button className="w-full" asChild>
                  <Link href="/auth/signup">無料登録して応募</Link>
                </Button>
                <Button variant="outline" className="w-full" asChild>
                  <Link href="/auth/login">ログインして応募</Link>
                </Button>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                学生アカウントでログインすると応募できます。
              </p>
            )}

            {company?.website && (
              <>
                <Separator />
                <a
                  href={company.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-primary hover:underline"
                >
                  企業サイトを見る
                </a>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
