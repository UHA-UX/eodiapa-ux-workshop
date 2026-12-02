import { useState } from 'react'
import { ChevronRight } from 'lucide-react'
import type { Triage } from '@/ai/assistant'
import { DEPARTMENTS, DOCTORS, type Department, type Doctor } from '@/data/hospital'
import ScreenTitle from '@/components/ScreenTitle'
import EmergencyNotice from '@/screens/EmergencyNotice'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

type Props = {
  triage: Triage
  department: Department | null
  onDepartmentChange: (department: Department) => void
  onSelect: (doctor: Doctor) => void
}

export default function Result({ triage, department, onDepartmentChange, onSelect }: Props) {
  const [picking, setPicking] = useState(department === null)
  const doctors = DOCTORS.filter((d) => d.department === department)
  const byAI = department !== null && department === triage.department

  return (
    <div>
      {triage.emergency && (
        <div className="mb-4">
          <EmergencyNotice selfHarm={triage.selfHarm} />
        </div>
      )}
      {byAI && <Badge variant="secondary">AI 추천</Badge>}
      <div className={byAI ? 'mt-2' : ''}>
        <ScreenTitle>{department ?? '진료과를 골라주세요'}</ScreenTitle>
      </div>
      {byAI && !triage.emergency && triage.message && (
        <p className="mt-3 rounded-lg bg-secondary p-4 text-base text-secondary-foreground">{triage.message}</p>
      )}
      {triage.department === null && department === null && (
        <p className="mt-2 text-base text-muted-foreground">
          적어주신 내용으로는 진료과를 추천하지 못했어요. 아래에서 직접 골라주세요.
        </p>
      )}

      {picking ? (
        <section aria-labelledby="pick-title" className="mt-6">
          <h2 id="pick-title" className="text-lg font-semibold">
            진료과 선택
          </h2>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {DEPARTMENTS.map((d) => (
              <Button
                key={d}
                variant={d === department ? 'default' : 'outline'}
                aria-pressed={d === department}
                onClick={() => {
                  onDepartmentChange(d)
                  setPicking(false)
                }}
                className="h-12 text-base"
              >
                {d}
              </Button>
            ))}
          </div>
        </section>
      ) : (
        <Button variant="link" onClick={() => setPicking(true)} className="mt-1 h-11 px-0 text-sm">
          다른 진료과 고르기
        </Button>
      )}

      {department && !picking && (
        <section aria-labelledby="doctors-title" className="mt-4">
          <h2 id="doctors-title" className="text-lg font-semibold">
            의료진 선택
          </h2>
          <ul className="mt-3 flex flex-col gap-3">
            {doctors.map((d) => (
              <li key={d.id}>
                <button
                  type="button"
                  disabled={!d.available}
                  onClick={() => onSelect(d)}
                  className="flex min-h-20 w-full items-center gap-4 rounded-lg border bg-card p-4 text-left transition-colors hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:hover:bg-muted"
                >
                  <img src={d.photo} alt="" className="size-12 shrink-0 rounded-full" />
                  <span className="flex-1">
                    <span className="flex items-center gap-2">
                      <span className="text-base font-semibold">{d.name} 교수</span>
                      <Badge variant={d.available ? 'secondary' : 'outline'}>
                        {d.available ? '예약 가능' : '휴진'}
                      </Badge>
                    </span>
                    <span className="mt-1 block text-sm text-muted-foreground">{d.specialty}</span>
                  </span>
                  {d.available && <ChevronRight className="size-5 text-muted-foreground" aria-hidden="true" />}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
