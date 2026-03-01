import { Users } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { createClient } from '@/lib/supabase/server'
import type { Metadata } from 'next'
import type { Profile, Job, Application, Company, ApplicationStatus } from '@/lib/types/database'

export const metadata: Metadata = { title: '応募者管理' }

interface ApplicationRow extends Pick<Application, 'id' | 'status' | 'message' | 'created_at'> {
  profiles: Pick<Profile, 'full_name' | 'email'> | null
  jobs: Pick<Job, 'title'> | null
}

const statusConfig: Record<ApplicationStatus, { label: string; variant: 'default' | 'secondary' | 'outline' | 'destructive' }> = {
  pending:    { label: '未確認',      variant: 'secondary' },
  reviewing:  { label: '書類選考中',  variant: 'default' },
  interview:  { label: '面接中',      variant: 'default' },
  offered:    { label: 'オファー済',  variant: 'default' },
  rejected:   { label: '不採用',      variant: 'destructive' },
  withdrawn:  { label: '辞退',        variant: 'outline' },
}

export default async function CompanyApplicationsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: companyData } = await supabase
    .from('companies')
    .select('id')
    .eq('profile_id', user.id)
    .single()

  const company = companyData as Pick<Company, 'id'> | null

  let applications: ApplicationRow[] = []

  if (company) {
    // 自社求人の ID を取得してから応募を取得
    const { data: jobsData } = await supabase
      .from('jobs')
      .select('id')
      .eq('company_id', company.id)

    const jobIds = ((jobsData ?? []) as { id: string }[]).map(j => j.id)

    if (jobIds.length > 0) {
      const { data: appsRaw } = await supabase
        .from('applications')
        .select(`
          id, status, message, created_at,
          profiles(full_name, email),
          jobs(title)
        `)
        .in('job_id', jobIds)
        .order('created_at', { ascending: false })

      applications = (appsRaw ?? []) as unknown as ApplicationRow[]
    }
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">応募者管理</h1>
        <span className="text-muted-foreground text-sm">{applications.length} 件の応募</span>
      </div>

      {applications.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Users className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">まだ応募がありません</p>
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {applications.map((app) => {
            const statusInfo = statusConfig[app.status] ?? { label: app.status, variant: 'secondary' as const }
            return (
              <Card key={app.id}>
                <CardContent className="flex items-center justify-between py-4 px-5 gap-4">
                  <div className="min-w-0">
                    <p className="font-medium text-sm">{app.profiles?.full_name ?? app.profiles?.email}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {app.jobs?.title} &middot; {new Date(app.created_at).toLocaleDateString('ja-JP')}
                    </p>
                    {app.message && (
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-1 italic">
                        &ldquo;{app.message}&rdquo;
                      </p>
                    )}
                  </div>
                  <Badge variant={statusInfo.variant} className="text-xs shrink-0">
                    {statusInfo.label}
                  </Badge>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
