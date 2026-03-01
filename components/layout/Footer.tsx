import Link from 'next/link'
import { Briefcase } from 'lucide-react'

export function Footer() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row items-start justify-between gap-8">
          <div className="flex flex-col gap-3">
            <Link href="/" className="flex items-center gap-2 font-bold text-lg">
              <Briefcase className="h-5 w-5 text-primary" />
              インターンマッチ
            </Link>
            <p className="text-sm text-muted-foreground max-w-xs">
              優良企業の長期インターン求人を探せるプラットフォーム
            </p>
          </div>

          <div className="flex gap-12 text-sm">
            <div className="flex flex-col gap-2">
              <p className="font-semibold text-foreground">学生の方</p>
              <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">求人を探す</Link>
              <Link href="/auth/signup" className="text-muted-foreground hover:text-foreground transition-colors">無料登録</Link>
            </div>
            <div className="flex flex-col gap-2">
              <p className="font-semibold text-foreground">企業の方</p>
              <Link href="/auth/login" className="text-muted-foreground hover:text-foreground transition-colors">ログイン</Link>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t pt-6 text-center text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} インターンマッチ. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
