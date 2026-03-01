import Link from 'next/link'
import { redirect } from 'next/navigation'
import { LayoutDashboard, Building2, Mail, Briefcase, Shield } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { Separator } from '@/components/ui/separator'
import type { Profile } from '@/lib/types/database'

const navItems = [
  { href: '/admin/dashboard',  label: 'ダッシュボード', icon: LayoutDashboard },
  { href: '/admin/invite',     label: '企業を招待',     icon: Mail },
  { href: '/admin/companies',  label: '企業一覧',       icon: Building2 },
]

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/auth/login')

  const { data } = await supabase
    .from('profiles')
    .select('role, full_name, email')
    .eq('id', user.id)
    .single()

  const profile = data as Pick<Profile, 'role' | 'full_name' | 'email'> | null

  if (profile?.role !== 'admin') redirect('/')

  return (
    <div className="flex min-h-screen">
      <aside className="w-60 shrink-0 border-r bg-muted/30 flex flex-col">
        <div className="p-5 border-b">
          <Link href="/" className="flex items-center gap-2 font-bold text-base hover:opacity-80 transition-opacity">
            <Briefcase className="h-5 w-5 text-primary" />
            インターンマッチ
          </Link>
          <div className="flex items-center gap-1 mt-1.5">
            <Shield className="h-3 w-3 text-destructive" />
            <span className="text-xs text-muted-foreground font-medium">管理者パネル</span>
          </div>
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
        <div className="p-4 text-xs text-muted-foreground">
          <p className="font-medium truncate">{profile?.full_name}</p>
          <p className="truncate">{profile?.email}</p>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}
