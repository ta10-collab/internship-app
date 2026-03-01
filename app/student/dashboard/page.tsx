import Link from 'next/link'
import { FileText, Search, Clock } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { createClient } from '@/lib/supabase/server'
import type { Metadata } from 'next'
import type { Profile, Application, ApplicationStatus, Job } from '@/lib/types/database'

export const metadata: Metadata = { title: 'マイページ' }

const statusLabel: Record<ApplicationStatus, { label: string; variant: 'default' | 'secondary' | 'outline' | 'destructive' }> = {
  pending:   { label: '選考中',     variant: 'secondary' },
  reviewing: { label: '書類選考',  variant: 'default' },
  interview: { label: '面接',      variant: 'default' },
  offered:   { label: 'オファー',  variant: 'default' },
  rejected:  { label: '不採用',    variant: 'destructive' },
  withdrawn: { label: '辞退',      variant: 'outline' },
}

interface AppRow extends Pick<Application, 'id' | 'status' | 'created_at'> {
  jobs: (Pick<Job, 'title'> & { companies: { name: string } | null }) | null
}

export default async function StudentDashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: profileData } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('id', user.id)
    .single()

  const profile = profileData as Pick<Profile, 'full_name'> | null

  const { data: appsRaw } = await supabase
    .from('applications')
    .select(`
      id, status, created_at,
      jobs(title, companies(name))
    `)
    .eq('student_id', user.id)
    .order('created_at', { ascending: false })
    .limit(5)

  const applications = (appsRaw ?? []) as unknown as AppRow[]

  const { count: applicationCount } = await supabase
    .from('applications')
    .select('*', { count: 'exact', head: true })
    .eq('student_id', user.id)

  const activeCount = applications.filter((a) =>
    ['reviewing', 'interview'].includes(a.status)
  ).length

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-1">
        こんにちは、{profile?.full_name ?? 'さん'}
      </h1>
      <p className="text-muted-foreground text-sm mb-6">インターン活動の状況を確認しましょう</p>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">応募数</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{applicationCount ?? 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">選考中</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeCount}</div>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-6">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">最近の応募</CardTitle>
          <Link href="/student/applications" className="text-sm text-primary hover:underline">
            すべて見る
          </Link>
        </CardHeader>
        <CardContent>
          {applications.length === 0 ? (
            <div className="text-center py-8 flex flex-col items-center gap-3">
              <Search className="h-10 w-10 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">まだ応募していません</p>
              <Button asChild>
                <Link href="/">求人を探す</Link>
              </Button>
            </div>
          ) : (
            <div className="flex flex-col divide-y">
              {applications.map((app) => {
                const s = statusLabel[app.status] ?? { label: app.status, variant: 'secondary' as const }
                return (
                  <div key={app.id} className="flex items-center justify-between py-3 gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{app.jobs?.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {app.jobs?.companies?.name} &middot;{' '}
                        {new Date(app.created_at).toLocaleDateString('ja-JP')}
                      </p>
                    </div>
                    <Badge variant={s.variant} className="text-xs shrink-0">{s.label}</Badge>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
