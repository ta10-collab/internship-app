import { Suspense } from 'react'
import Link from 'next/link'
import { Briefcase } from 'lucide-react'
import { LoginForm } from '@/components/features/auth/LoginForm'

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4">
      <div className="w-full max-w-sm">
        <div className="flex justify-center mb-8">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl hover:opacity-80 transition-opacity">
            <Briefcase className="h-6 w-6 text-primary" />
            インターンマッチ
          </Link>
        </div>

        {/* useSearchParams を使う LoginForm は Suspense で囲む */}
        <Suspense fallback={<div className="h-64 rounded-xl bg-muted animate-pulse" />}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  )
}
