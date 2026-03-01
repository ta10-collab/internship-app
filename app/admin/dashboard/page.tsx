import { Building2, Users, Briefcase, FileText } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { createClient } from '@/lib/supabase/server'
import type { Metadata } from 'next'
import type { Profile, Job, Application } from '@/lib/types/database'

export const metadata: Metadata = { title: '管理ダッシュボード' }

interface ApplicationRow extends Pick<Application, 'id' | 'created_at'> {
  profiles: Pick<Profile, 'full_name' | 'email'> | null
  jobs: (Pick<Job, 'title'> & { companies: { name: string } | null }) | null
}

export default async function AdminDashboardPage() {
  const supabase = await createClient()

  const [
    { count: companyCount },
    { count: studentCount },
    { count: jobCount },
    { count: applicationCount },
  ] = await Promise.all([
    supabase.from('companies').select('*', { count: 'exact', head: true }),
    supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'student'),
    supabase.from('jobs').select('*', { count: 'exact', head: true }),
    supabase.from('applications').select('*', { count: 'exact', head: true }),
  ])

  const stats = [
    { label: '登録企業数',   value: companyCount ?? 0,     icon: Building2, color: 'text-blue-600' },
    { label: '登録学生数',   value: studentCount ?? 0,     icon: Users,     color: 'text-green-600' },
    { label: '掲載求人数',   value: jobCount ?? 0,         icon: Briefcase, color: 'text-orange-600' },
    { label: '総応募数',     value: applicationCount ?? 0, icon: FileText,  color: 'text-purple-600' },
  ]

  const { data: recentApplicationsRaw } = await supabase
    .from('applications')
    .select(`
      id, created_at,
      profiles(full_name, email),
      jobs(title, companies(name))
    `)
    .order('created_at', { ascending: false })
    .limit(5)

  const recentApplications = (recentApplicationsRaw ?? []) as unknown as ApplicationRow[]

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">ダッシュボード</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.label}
              </CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value.toLocaleString()}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">最近の応募</CardTitle>
        </CardHeader>
        <CardContent>
          {recentApplications.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">応募はまだありません</p>
          ) : (
            <div className="flex flex-col divide-y">
              {recentApplications.map((app) => (
                <div key={app.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-medium">{app.profiles?.full_name ?? app.profiles?.email}</p>
                    <p className="text-muted-foreground text-xs">
                      {app.jobs?.title} - {app.jobs?.companies?.name}
                    </p>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(app.created_at).toLocaleDateString('ja-JP')}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
