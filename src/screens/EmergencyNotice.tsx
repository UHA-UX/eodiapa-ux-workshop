import { Phone, TriangleAlert } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'

type Props = {
  selfHarm?: boolean
}

export default function EmergencyNotice({ selfHarm = false }: Props) {
  return (
    <Alert variant="destructive" className="p-4">
      <TriangleAlert aria-hidden="true" />
      <AlertTitle className="text-base font-semibold">응급일 수 있어요</AlertTitle>
      <AlertDescription className="text-base break-keep text-destructive">
        {selfHarm
          ? '지금 위험하다면 119 또는 112에 전화하세요. 힘든 마음은 109(24시간 자살예방상담)에서 들어줘요.'
          : '지금 119에 전화하거나 가까운 응급실에 가세요.'}
      </AlertDescription>
      <div className="col-span-full mt-3 flex gap-2">
        <Button asChild variant="destructive" className="h-12 flex-1 text-base">
          <a href="tel:119">
            <Phone aria-hidden="true" className="size-5" />
            119 전화
          </a>
        </Button>
        {selfHarm && (
          <Button asChild variant="destructive" className="h-12 flex-1 text-base">
            <a href="tel:109">
              <Phone aria-hidden="true" className="size-5" />
              109 전화
            </a>
          </Button>
        )}
      </div>
    </Alert>
  )
}
