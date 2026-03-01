import Link from 'next/link'
import { MapPin, Clock, Banknote, Building2 } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { JobWithCompany } from '@/lib/types/database'

interface JobCardProps {
  job: JobWithCompany
}

const workTypeLabel: Record<string, string> = {
  remote: 'リモート',
  onsite: '出社',
  hybrid: 'ハイブリッド',
}

const workTypeBadgeVariant: Record<string, 'default' | 'secondary' | 'outline'> = {
  remote: 'default',
  onsite: 'secondary',
  hybrid: 'outline',
}

export function JobCard({ job }: JobCardProps) {
  const salary =
    job.salary_min && job.salary_max
      ? `月 ${job.salary_min.toLocaleString()}〜${job.salary_max.toLocaleString()}円`
      : job.salary_min
      ? `月 ${job.salary_min.toLocaleString()}円〜`
      : null

  return (
    <Link href={`/jobs/${job.id}`}>
      <Card className="h-full hover:shadow-md transition-shadow cursor-pointer group border hover:border-primary/30">
        <CardContent className="p-5 flex flex-col gap-3 h-full">
          {/* 企業名 */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Building2 className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{job.companies.name}</span>
          </div>

          {/* 求人タイトル */}
          <h3 className="font-semibold text-base leading-snug group-hover:text-primary transition-colors line-clamp-2">
            {job.title}
          </h3>

          {/* メタ情報 */}
          <div className="flex flex-col gap-1.5 mt-auto">
            {job.location && (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <MapPin className="h-3 w-3 shrink-0" />
                <span>{job.location}</span>
              </div>
            )}
            {job.duration && (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Clock className="h-3 w-3 shrink-0" />
                <span>{job.duration}</span>
              </div>
            )}
            {salary && (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Banknote className="h-3 w-3 shrink-0" />
                <span>{salary}</span>
              </div>
            )}
          </div>

          {/* バッジ */}
          <div className="flex items-center gap-2 flex-wrap pt-1">
            {job.work_type && (
              <Badge variant={workTypeBadgeVariant[job.work_type] ?? 'outline'} className="text-xs">
                {workTypeLabel[job.work_type]}
              </Badge>
            )}
            {job.companies.industry && (
              <Badge variant="outline" className="text-xs">
                {job.companies.industry}
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
