import { NextResponse } from 'next/server'
import { createClient, createAdminClient } from '@/lib/supabase/server'
import type { Profile } from '@/lib/types/database'

export async function POST(request: Request) {
  // 1. 呼び出し元が Admin かどうかを確認
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: '認証が必要です' }, { status: 401 })
  }

  const { data: profileData } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  const profile = profileData as Pick<Profile, 'role'> | null

  if (profile?.role !== 'admin') {
    return NextResponse.json({ error: '管理者権限が必要です' }, { status: 403 })
  }

  // 2. リクエストボディを取得
  let email: string, companyName: string
  try {
    const body = await request.json()
    email = body.email?.trim()
    companyName = body.companyName?.trim()

    if (!email || !companyName) {
      return NextResponse.json(
        { error: 'email と companyName は必須です' },
        { status: 400 }
      )
    }
  } catch {
    return NextResponse.json({ error: '不正なリクエスト形式です' }, { status: 400 })
  }

  // 3. Service Role Key を使って招待メール送信
  const adminClient = await createAdminClient()

  const { data, error } = await adminClient.auth.admin.inviteUserByEmail(email, {
    data: {
      role: 'company',
      company_name: companyName,
      full_name: companyName,
    },
    redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'}/auth/callback`,
  })

  if (error) {
    console.error('[/api/admin/invite] error:', error)
    if (error.message.includes('already registered')) {
      return NextResponse.json(
        { error: 'このメールアドレスは既に登録されています' },
        { status: 409 }
      )
    }
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({
    success: true,
    userId: data.user?.id,
    message: `${email} に招待メールを送信しました`,
  })
}
