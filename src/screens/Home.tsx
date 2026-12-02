import { useEffect, useRef, useState, type FormEvent } from 'react'
import { LoaderCircle, Sparkles } from 'lucide-react'
import { detectDanger, recommendDepartment, tidyMemo, type Triage } from '@/ai/assistant'
import ScreenTitle from '@/components/ScreenTitle'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import EmergencyNotice from '@/screens/EmergencyNotice'

const EXAMPLES = [
  '목이 아프고 기침이 나요',
  '배가 아프고 설사를 해요',
  '무릎이 시큰거려요',
  '피부가 가렵고 두드러기가 났어요',
  '눈이 충혈되고 침침해요',
]

type Props = {
  symptom: string
  onSymptomChange: (text: string) => void
  onResult: (result: Triage) => void
}

export default function Home({ symptom, onSymptomChange, onResult }: Props) {
  const [loading, setLoading] = useState(false)
  const [empty, setEmpty] = useState(false)
  const [failed, setFailed] = useState<'long' | 'retry' | null>(null)
  const [tidying, setTidying] = useState(false)
  const [tidyStatus, setTidyStatus] = useState<'idle' | 'done' | 'failed'>('idle')
  const failedRef = useRef<HTMLDivElement>(null)
  const danger = detectDanger(symptom)

  useEffect(() => {
    if (failed) failedRef.current?.scrollIntoView({ block: 'nearest' })
  }, [failed])

  const tidy = async () => {
    if (tidying || loading || !symptom.trim()) return
    setTidying(true)
    setTidyStatus('idle')
    try {
      const result = await tidyMemo(symptom)
      onSymptomChange(result.text)
      setTidyStatus('done')
    } catch {
      setTidyStatus('failed')
    } finally {
      setTidying(false)
    }
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (loading || tidying) return
    if (!symptom.trim()) {
      setEmpty(true)
      return
    }
    setLoading(true)
    setFailed(null)
    try {
      onResult(await recommendDepartment(symptom))
    } catch (e) {
      setFailed(e instanceof Error && e.message === 'TOO_LONG' ? 'long' : 'retry')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <ScreenTitle>어디가 불편하세요?</ScreenTitle>

      <div className="mt-6 flex flex-col gap-2">
        <div className="flex items-end justify-between gap-2">
          <Label htmlFor="symptom" className="text-base">
            증상
          </Label>
          <Button
            type="button"
            variant="outline"
            disabled={tidying || loading || !symptom.trim()}
            onClick={tidy}
            className="h-11 gap-1 px-3 text-sm"
          >
            {tidying ? (
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="size-4" aria-hidden="true" />
            )}
            {tidying ? '다듬는 중' : 'AI로 다듬기'}
          </Button>
        </div>
        <p id="symptom-hint" className="text-sm text-muted-foreground">
          언제부터, 어디가, 어떻게 불편한지 편하게 적어주세요. 이 글은 의료진에게도 전달돼요.
        </p>
        <Textarea
          id="symptom"
          value={symptom}
          onChange={(e) => {
            onSymptomChange(e.target.value)
            setEmpty(false)
            setTidyStatus('idle')
          }}
          aria-describedby={empty ? 'symptom-hint symptom-error' : 'symptom-hint'}
          aria-invalid={empty}
          disabled={loading || tidying}
          className="min-h-32 text-base"
        />
        <p role="status" className={tidyStatus === 'failed' ? 'text-sm font-medium text-destructive' : 'text-sm text-muted-foreground'}>
          {tidyStatus === 'done' && '글을 다듬었어요.'}
          {tidyStatus === 'failed' && '글을 다듬지 못했어요. 적어주신 내용은 그대로예요. 다시 시도해 주세요.'}
        </p>
        {empty && (
          <p id="symptom-error" className="text-sm font-medium text-destructive">
            증상을 한 줄 이상 적어주세요.
          </p>
        )}
      </div>

      <div className="mt-4">
        <p className="text-sm text-muted-foreground">이렇게 적어볼 수 있어요</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {EXAMPLES.map((q) => (
            <Button
              key={q}
              type="button"
              variant="secondary"
              disabled={loading}
              onClick={() => {
                onSymptomChange(q)
                setEmpty(false)
              }}
              className="h-11 rounded-full px-4 text-sm"
            >
              {q}
            </Button>
          ))}
        </div>
      </div>

      {failed && (
        <div ref={failedRef} className="mt-6 flex flex-col gap-4">
          {danger.emergency && <EmergencyNotice selfHarm={danger.selfHarm} />}
          <Alert variant="destructive">
            <AlertTitle>{failed === 'long' ? '글이 너무 길어요' : '진료과를 추천받지 못했어요'}</AlertTitle>
            <AlertDescription>
              <p>
                {failed === 'long' ? '내용을 줄여서 다시 시도해 주세요.' : '잠시 후 다시 시도해 주세요.'} 적어주신 증상은
                그대로 남아 있어요.
              </p>
              {!danger.emergency && <p>숨이 차거나 가슴이 아프면 119에 전화하세요.</p>}
            </AlertDescription>
            <Button
              type="button"
              variant="outline"
              onClick={() => onResult({ department: null, message: '', ...danger })}
              className="mt-3 h-11 w-full text-base"
            >
              진료과 직접 고르기
            </Button>
          </Alert>
        </div>
      )}

      <Button type="submit" disabled={loading || tidying} className="mt-6 h-12 w-full text-base">
        {loading && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
        {loading ? '증상을 살펴보고 있어요' : failed ? '다시 시도하기' : '진료과 추천받기'}
      </Button>
      <p role="status" className="sr-only">
        {loading ? '증상을 살펴보고 있어요. 잠시만 기다려 주세요.' : ''}
      </p>
    </form>
  )
}
