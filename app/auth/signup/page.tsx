import { Suspense } from 'react'
import Link from 'next/link'
import { Briefcase } from 'lucide-react'
import { SignupForm } from '@/components/features/auth/SignupForm'

export default function SignupPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4">
      <div className="w-full max-w-sm">
        <div className="flex justify-center mb-8">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl hover:opacity-80 transition-opacity">
            <Briefcase className="h-6 w-6 text-primary" />
            インターンマッチ
          </Link>
        </div>

        <Suspense fallback={<div className="h-80 rounded-xl bg-muted animate-pulse" />}>
          <SignupForm />
        </Suspense>
      </div>
    </div>
  )
}
