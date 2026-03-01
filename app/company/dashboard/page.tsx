import Link from 'next/link'
import { Briefcase, Users, Eye, Plus } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/server'
import type { Metadata } from 'next'
import type { Company } from '@/lib/types/database'

export const metadata: Metadata = { title: '企業ダッシュボード' }

export default async function CompanyDashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: companyData } = await supabase
    .from('companies')
    .select('id, name')
    .eq('profile_id', user.id)
    .single()

  const company = companyData as Pick<Company, 'id' | 'name'> | null

  let jobCount = 0, publishedCount = 0, applicationCount = 0

  if (company) {
    const [jAll, jPub, apps] = await Promise.all([
      supabase.from('jobs').select('*', { count: 'exact', head: true }).eq('company_id', company.id),
      supabase.from('jobs').select('*', { count: 'exact', head: true }).eq('company_id', company.id).eq('is_published', true),
      supabase.from('jobs').select('id').eq('company_id', company.id),
    ])
    jobCount = jAll.count ?? 0
    publishedCount = jPub.count ?? 0

    if (apps.data && apps.data.length > 0) {
      const jobIds = (apps.data as { id: string }[]).map(j => j.id)
      const { count } = await supabase
        .from('applications')
        .select('*', { count: 'exact', head: true })
        .in('job_id', jobIds)
      applicationCount = count ?? 0
    }
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">ダッシュボード</h1>
        <Button asChild>
          <Link href="/company/jobs/new" className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            求人を作成
          </Link>
        </Button>
      </div>

      {!company ? (
        <Card className="border-dashed">
          <CardContent className="text-center py-12 flex flex-col items-center gap-4">
            <Briefcase className="h-12 w-12 text-muted-foreground" />
            <div>
              <p className="font-semibold mb-1">企業プロフィールを設定してください</p>
              <p className="text-sm text-muted-foreground">求人を掲載する前に、企業情報を入力してください。</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { label: '求人数（合計）',   value: jobCount,         icon: Briefcase, href: '/company/jobs' },
            { label: '公開中の求人',     value: publishedCount,   icon: Eye,       href: '/company/jobs' },
            { label: '受け取った応募数', value: applicationCount, icon: Users,     href: '/company/applications' },
          ].map((stat) => (
            <Link key={stat.label} href={stat.href}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">{stat.label}</CardTitle>
                  <stat.icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
