import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  // NOTE: Database generic は supabase gen types で生成後に追加推奨
  // MVPでは型アサーション (as Type) でカバー
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
