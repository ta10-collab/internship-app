import Link from 'next/link'
import { FileText, ExternalLink } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { createClient } from '@/lib/supabase/server'
import type { Metadata } from 'next'
import type { Application, ApplicationStatus, Job } from '@/lib/types/database'

export const metadata: Metadata = { title: '応募履歴' }

const statusConfig: Record<ApplicationStatus, { label: string; variant: 'default' | 'secondary' | 'outline' | 'destructive' }> = {
  pending:   { label: '書類確認待ち', variant: 'secondary' },
  reviewing: { label: '書類選考中',   variant: 'default' },
  interview: { label: '面接中',       variant: 'default' },
  offered:   { label: 'オファー',     variant: 'default' },
  rejected:  { label: '不採用',       variant: 'destructive' },
  withdrawn: { label: '辞退',         variant: 'outline' },
}

interface AppRow extends Pick<Application, 'id' | 'status' | 'created_at'> {
  jobs: (Pick<Job, 'id' | 'title' | 'location' | 'work_type'> & { companies: { name: string } | null }) | null
}

export default async function StudentApplicationsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: appsRaw } = await supabase
    .from('applications')
    .select(`
      id, status, created_at,
      jobs(id, title, location, work_type, companies(name))
    `)
    .eq('student_id', user.id)
    .order('created_at', { ascending: false })

  const applications = (appsRaw ?? []) as unknown as AppRow[]

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">応募履歴</h1>

      {applications.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12 flex flex-col items-center gap-3">
            <FileText className="h-10 w-10 text-muted-foreground" />
            <p className="text-muted-foreground">応募履歴がありません</p>
            <Link href="/" className="text-sm text-primary hover:underline">
              求人を探す
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {applications.map((app) => {
            const s = statusConfig[app.status] ?? { label: app.status, variant: 'secondary' as const }
            return (
              <Card key={app.id}>
                <CardContent className="flex items-center justify-between py-4 px-5 gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-sm truncate">{app.jobs?.title}</p>
                      {app.jobs?.id && (
                        <Link href={`/jobs/${app.jobs.id}`} className="text-muted-foreground hover:text-foreground shrink-0">
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {app.jobs?.companies?.name}
                      {app.jobs?.location && ` · ${app.jobs.location}`}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      応募日: {new Date(app.created_at).toLocaleDateString('ja-JP')}
                    </p>
                  </div>
                  <Badge variant={s.variant} className="text-xs shrink-0">{s.label}</Badge>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
