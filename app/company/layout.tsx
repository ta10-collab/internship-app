import Link from 'next/link'
import { redirect } from 'next/navigation'
import { LayoutDashboard, Briefcase, Users, Building2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { Separator } from '@/components/ui/separator'
import type { Profile, Company } from '@/lib/types/database'

const navItems = [
  { href: '/company/dashboard',    label: 'ダッシュボード', icon: LayoutDashboard },
  { href: '/company/jobs',         label: '求人管理',       icon: Briefcase },
  { href: '/company/applications', label: '応募者管理',     icon: Users },
]

export default async function CompanyLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/auth/login')

  const { data: profileData } = await supabase
    .from('profiles')
    .select('role, full_name, email')
    .eq('id', user.id)
    .single()

  const profile = profileData as Pick<Profile, 'role' | 'full_name' | 'email'> | null

  if (profile?.role !== 'company') redirect('/')

  const { data: companyData } = await supabase
    .from('companies')
    .select('name')
    .eq('profile_id', user.id)
    .single()

  const company = companyData as Pick<Company, 'name'> | null

  return (
    <div className="flex min-h-screen">
      <aside className="w-60 shrink-0 border-r bg-muted/30 flex flex-col">
        <div className="p-5 border-b">
          <div className="flex items-center gap-2 font-bold text-base">
            <Building2 className="h-5 w-5 text-primary" />
            <span className="truncate">{company?.name ?? '企業管理画面'}</span>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5 truncate">{profile?.email}</p>
        </div>

        <nav className="flex-1 p-3 flex flex-col gap-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
            >
              <item.icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          ))}
        </nav>

        <Separator />
        <div className="p-4">
          <Link href="/" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
            ← 公開サイトへ
          </Link>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  )
}
