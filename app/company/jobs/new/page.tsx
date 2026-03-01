'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { createClient } from '@/lib/supabase/client'

export default function NewJobPage() {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)

    // 自分の company_id を取得
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { toast.error('ログインが必要です'); setLoading(false); return }

    const { data: company } = await supabase
      .from('companies')
      .select('id')
      .eq('profile_id', user.id)
      .single()

    if (!company) {
      toast.error('企業プロフィールが設定されていません')
      setLoading(false)
      return
    }

    const { error } = await supabase.from('jobs').insert({
      company_id: company.id,
      title: formData.get('title') as string,
      description: formData.get('description') as string,
      requirements: formData.get('requirements') as string || null,
      location: formData.get('location') as string || null,
      work_type: formData.get('work_type') as 'remote' | 'onsite' | 'hybrid' | null,
      salary_min: formData.get('salary_min') ? Number(formData.get('salary_min')) : null,
      salary_max: formData.get('salary_max') ? Number(formData.get('salary_max')) : null,
      duration: formData.get('duration') as string || null,
      deadline: formData.get('deadline') as string || null,
      is_published: false,
    })

    if (error) {
      toast.error('求人の作成に失敗しました', { description: error.message })
      setLoading(false)
      return
    }

    toast.success('求人を作成しました（非公開）', {
      description: '求人一覧から公開設定を変更できます。',
    })
    router.push('/company/jobs')
    router.refresh()
  }

  return (
    <div className="p-8 max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">求人を作成</h1>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">基本情報</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="title">求人タイトル *</Label>
              <Input id="title" name="title" placeholder="Webエンジニアインターン（React/Next.js）" required />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="description">仕事内容 *</Label>
              <Textarea
                id="description"
                name="description"
                placeholder="業務内容、チーム構成、使用技術などを詳しく記載してください..."
                rows={6}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="requirements">応募要件</Label>
              <Textarea
                id="requirements"
                name="requirements"
                placeholder="必須スキル、歓迎スキル、その他条件..."
                rows={4}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="location">勤務地</Label>
                <Input id="location" name="location" placeholder="東京都渋谷区" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="work_type">勤務形態</Label>
                <Select name="work_type">
                  <SelectTrigger id="work_type">
                    <SelectValue placeholder="選択してください" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="remote">リモート</SelectItem>
                    <SelectItem value="onsite">出社</SelectItem>
                    <SelectItem value="hybrid">ハイブリッド</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="salary_min">給与下限（円/月）</Label>
                <Input id="salary_min" name="salary_min" type="number" placeholder="150000" min={0} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="salary_max">給与上限（円/月）</Label>
                <Input id="salary_max" name="salary_max" type="number" placeholder="250000" min={0} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="duration">期間</Label>
                <Input id="duration" name="duration" placeholder="6ヶ月〜（相談可）" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="deadline">応募締切</Label>
                <Input id="deadline" name="deadline" type="date" />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t">
              <Button type="button" variant="outline" onClick={() => router.back()}>
                キャンセル
              </Button>
              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                下書き保存
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}
