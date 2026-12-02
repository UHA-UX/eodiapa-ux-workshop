import { DEPARTMENTS, type Department } from '@/data/hospital'
import { askAI, parseJson } from './client'
import { MEMO_PROMPT, TRIAGE_PROMPT } from './prompts'

/** AI가 진료과 추천에서 돌려주는 값. 지시문에 항목을 추가하면 여기에도 추가하세요. */
export type Triage = {
  /** 추천 진료과. AI가 목록에 없는 답을 하면 null */
  department: Department | null
  /** AI가 사용자에게 건네는 한마디 */
  message: string
  /** 응급일 수 있음. AI 판단 또는 증상 키워드 검사 중 하나라도 해당하면 true */
  emergency: boolean
  /** 스스로 해칠 우려가 있음 */
  selfHarm: boolean
}

/** AI가 메모 다듬기에서 돌려주는 값. 지시문에 항목을 추가하면 여기에도 추가하세요. */
export type MemoResult = {
  text: string
}

/**
 * 응급·자해 단서 키워드. 띄어쓰기를 지우고 검사하고, 부정문("숨은 안 차요")도 걸러내지 않아요.
 * AI 판단과 별개로 동작하고, 하나라도 해당하면 응급으로 봐요. 임시 기준이라 전문의 검수가 필요해요.
 */
const EMERGENCY_PATTERNS: RegExp[] = [
  /가슴.{0,6}(아프|아파|통증|답답|조이|쥐어|짓눌|짓누|압박|뻐근)/,
  /숨.{0,5}(차|막히|가쁘|가빠|힘들|어렵|못쉬|안쉬|쉬기)/,
  /호흡.{0,4}(곤란|힘들|어렵)/,
  /의식.{0,4}(없|잃|흐리|저하)|쓰러|기절|실신|정신을?잃|깨워도|반응이?없/,
  /(한쪽|왼쪽|오른쪽).{0,6}(마비|힘이?(없|빠)|저리|감각)|입이?(한쪽으로)?돌아|말이?(어눌|꼬|안나)|발음이?(어눌|이상)/,
  /갑자기.{0,6}(안보|시야|앞이)|한쪽눈.{0,4}(안보|실명)|벼락.{0,4}두통|난생처음.{0,6}두통/,
  /피를?(토|쏟)|토혈|각혈|피가?(안멈|멈추지)|지혈.{0,4}(안|되지)|검은변|혈변|하혈/,
  /경련|발작/,
  /(얼굴|입술|혀).{0,4}(붓|부어|부종)|목이?(조이|막히)|기도.{0,4}(막|좁)/,
  /과다복용|약을?(많이|한꺼번에)(먹|삼)|(약|세제|독|이물).{0,4}삼켰|독극물|농약|가스.{0,4}(마시|맡)/,
  /머리.{0,6}(부딪|다쳐|맞).{0,10}(토|의식|어지)/,
]

const SELF_HARM_PATTERNS: RegExp[] = [/죽고싶|자살|자해|목숨을?끊|극단적.{0,4}선택|사라지고싶|없어지고싶/]

const squash = (text: string) => text.replace(/\s+/g, '')

/** 증상 글에서 응급·자해 단서를 찾아요. */
export function detectDanger(symptom: string): { emergency: boolean; selfHarm: boolean } {
  const text = squash(symptom)
  const selfHarm = SELF_HARM_PATTERNS.some((p) => p.test(text))
  const emergency = selfHarm || EMERGENCY_PATTERNS.some((p) => p.test(text))
  return { emergency, selfHarm }
}

/** AI가 true를 "true" 문자열로 줘도 읽어요. */
const asFlag = (v: unknown) => v === true || v === 'true'

export async function recommendDepartment(symptom: string): Promise<Triage> {
  const answer = await askAI(TRIAGE_PROMPT, symptom)
  const data = parseJson<Record<string, unknown>>(answer) ?? {}
  const department = DEPARTMENTS.find((d) => d === data.department) ?? null
  const message = typeof data.message === 'string' ? data.message : ''
  const danger = detectDanger(symptom)
  // 응급 항목이 없는 답이라도 119·응급실을 언급하면 응급으로 봐요.
  const answeredEmergency = data.emergency === undefined && /119|응급실/.test(answer)
  const selfHarm = asFlag(data.selfHarm) || danger.selfHarm
  const emergency = asFlag(data.emergency) || answeredEmergency || danger.emergency || selfHarm
  return { ...data, department, message, emergency, selfHarm }
}

export async function tidyMemo(memo: string): Promise<MemoResult> {
  const answer = await askAI(MEMO_PROMPT, memo)
  const data = parseJson<Record<string, unknown>>(answer) ?? {}
  const text = typeof data.text === 'string' && data.text.trim() ? data.text : memo
  return { ...data, text }
}
