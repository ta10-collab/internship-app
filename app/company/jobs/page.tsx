import Link from 'next/link'
import { Plus, Eye, EyeOff, Pencil } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { createClient } from '@/lib/supabase/server'
import type { Metadata } from 'next'
import type { Job, Company } from '@/lib/types/database'

export const metadata: Metadata = { title: '求人管理' }

export default async function CompanyJobsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: companyData } = await supabase
    .from('companies')
    .select('id')
    .eq('profile_id', user.id)
    .single()

  const company = companyData as Pick<Company, 'id'> | null

  const { data: jobsRaw } = company
    ? await supabase
        .from('jobs')
        .select('id, title, is_published, created_at')
        .eq('company_id', company.id)
        .order('created_at', { ascending: false })
    : { data: [] }

  const jobs = (jobsRaw ?? []) as Pick<Job, 'id' | 'title' | 'is_published' | 'created_at'>[]

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">求人管理</h1>
        <Button asChild>
          <Link href="/company/jobs/new" className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            新規作成
          </Link>
        </Button>
      </div>

      {jobs.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="text-center py-12">
            <p className="text-muted-foreground mb-4">求人がまだありません</p>
            <Button asChild>
              <Link href="/company/jobs/new">最初の求人を作成する</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {jobs.map((job) => (
            <Card key={job.id}>
              <CardContent className="flex items-center justify-between py-4 px-5 gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  {job.is_published ? (
                    <Eye className="h-4 w-4 text-green-500 shrink-0" />
                  ) : (
                    <EyeOff className="h-4 w-4 text-muted-foreground shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className="font-medium text-sm truncate">{job.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(job.created_at).toLocaleDateString('ja-JP')} 作成
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant={job.is_published ? 'default' : 'secondary'} className="text-xs">
                    {job.is_published ? '公開中' : '非公開'}
                  </Badge>
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/company/jobs/${job.id}/edit`} className="flex items-center gap-1">
                      <Pencil className="h-3 w-3" />
                      編集
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
