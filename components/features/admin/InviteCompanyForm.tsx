'use client'

import { useState } from 'react'
import { Send, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function InviteCompanyForm() {
  const [email, setEmail] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch('/api/admin/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, companyName }),
      })

      const data = await res.json()

      if (!res.ok) {
        toast.error('招待に失敗しました', { description: data.error })
        return
      }

      toast.success('招待メールを送信しました', {
        description: `${email} に招待リンクを送信しました。`,
      })
      setEmail('')
      setCompanyName('')
    } catch {
      toast.error('ネットワークエラーが発生しました')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="companyName">企業名</Label>
        <Input
          id="companyName"
          type="text"
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
          placeholder="株式会社〇〇"
          required
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="email">担当者メールアドレス</Label>
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="contact@company.co.jp"
          required
        />
        <p className="text-xs text-muted-foreground">
          このアドレスに招待リンクを送信します。リンクからパスワードを設定して企業アカウントを作成できます。
        </p>
      </div>
      <Button type="submit" disabled={loading} className="w-full sm:w-auto self-start gap-2">
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Send className="h-4 w-4" />
        )}
        招待メールを送信
      </Button>
    </form>
  )
}
