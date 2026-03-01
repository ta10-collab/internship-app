import Link from 'next/link'
import { redirect } from 'next/navigation'
import { LayoutDashboard, FileText, User, Briefcase } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { Separator } from '@/components/ui/separator'
import type { Profile } from '@/lib/types/database'

const navItems = [
  { href: '/student/dashboard',    label: 'マイページ',   icon: LayoutDashboard },
  { href: '/student/applications', label: '応募履歴',     icon: FileText },
  { href: '/student/profile',      label: 'プロフィール', icon: User },
]

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/auth/login')

  const { data: profileData } = await supabase
    .from('profiles')
    .select('role, full_name, email')
    .eq('id', user.id)
    .single()

  const profile = profileData as Pick<Profile, 'role' | 'full_name' | 'email'> | null

  if (profile?.role !== 'student') redirect('/')

  return (
    <div className="flex min-h-screen">
      <aside className="w-60 shrink-0 border-r bg-muted/30 flex flex-col">
        <div className="p-5 border-b">
          <Link href="/" className="flex items-center gap-2 font-bold text-base hover:opacity-80 transition-opacity">
            <Briefcase className="h-5 w-5 text-primary" />
            インターンマッチ
          </Link>
          <p className="text-xs text-muted-foreground mt-0.5 truncate">{profile?.full_name ?? profile?.email}</p>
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
            ← 求人を探す
          </Link>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  )
}
