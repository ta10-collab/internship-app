import { Mail, Clock, CheckCircle2 } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { InviteCompanyForm } from '@/components/features/admin/InviteCompanyForm'
import { createClient } from '@/lib/supabase/server'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: '企業招待' }

interface CompanyProfileRow {
  id: string
  email: string | null
  full_name: string | null
  created_at: string
  companies: { id: string; name: string } | null
}

export default async function AdminInvitePage() {
  const supabase = await createClient()

  const { data: companiesRaw } = await supabase
    .from('profiles')
    .select(`
      id, email, full_name, created_at,
      companies(id, name)
    `)
    .eq('role', 'company')
    .order('created_at', { ascending: false })

  const companies = (companiesRaw ?? []) as unknown as CompanyProfileRow[]

  return (
    <div className="p-8 max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">企業を招待</h1>
        <p className="text-muted-foreground text-sm mt-1">
          CloudSignでの契約完了後、企業担当者のメールアドレスに招待リンクを送信してください。
        </p>
      </div>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Mail className="h-4 w-4" />
            新規招待
          </CardTitle>
          <CardDescription>
            招待リンクは72時間有効です。有効期限切れの場合は再送信してください。
          </CardDescription>
        </CardHeader>
        <CardContent>
          <InviteCompanyForm />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">招待済み企業一覧</CardTitle>
          <CardDescription>
            現在 {companies.length} 社が登録されています
          </CardDescription>
        </CardHeader>
        <CardContent>
          {companies.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">
              招待済みの企業はまだありません
            </p>
          ) : (
            <div className="flex flex-col divide-y">
              {companies.map((company) => {
                const isSetup = !!company.companies
                return (
                  <div key={company.id} className="flex items-center justify-between py-3 gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {isSetup ? (
                        <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />
                      ) : (
                        <Clock className="h-4 w-4 text-orange-400 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">
                          {company.companies?.name ?? company.full_name ?? '（未設定）'}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">{company.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge variant={isSetup ? 'default' : 'secondary'} className="text-xs">
                        {isSetup ? '設定完了' : '招待中'}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {new Date(company.created_at).toLocaleDateString('ja-JP')}
                      </span>
                    </div>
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
