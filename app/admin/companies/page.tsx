import { Building2, ExternalLink } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { createClient } from '@/lib/supabase/server'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: '企業管理' }

interface CompanyRow {
  id: string
  name: string
  website: string | null
  industry: string | null
  created_at: string
  profiles: { email: string | null } | null
  jobs: { count: number }[]
}

export default async function AdminCompaniesPage() {
  const supabase = await createClient()

  const { data: companiesRaw } = await supabase
    .from('companies')
    .select(`
      id, name, website, industry, created_at,
      profiles(email),
      jobs(count)
    `)
    .order('created_at', { ascending: false })

  const companies = (companiesRaw ?? []) as unknown as CompanyRow[]

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">企業一覧</h1>
        <span className="text-muted-foreground text-sm">{companies.length} 社</span>
      </div>

      {companies.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Building2 className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">登録企業はまだありません</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {companies.map((company) => {
            const jobCount = company.jobs?.[0]?.count ?? 0
            return (
              <Card key={company.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base">{company.name}</CardTitle>
                    {company.website && (
                      <a
                        href={company.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-muted-foreground hover:text-foreground transition-colors shrink-0"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">{company.profiles?.email}</p>
                </CardHeader>
                <CardContent className="flex items-center gap-2 flex-wrap pt-0">
                  {company.industry && (
                    <Badge variant="outline" className="text-xs">{company.industry}</Badge>
                  )}
                  <Badge variant="secondary" className="text-xs">求人 {jobCount}件</Badge>
                  <span className="text-xs text-muted-foreground ml-auto">
                    {new Date(company.created_at).toLocaleDateString('ja-JP')} 登録
                  </span>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
