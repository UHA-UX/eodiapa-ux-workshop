# 어디아파 🩺

증상을 적으면 AI가 진료과를 추천해주고, 의료진·날짜·시간을 골라 바로 예약까지 하는 병원 예약 도우미예요.

경남대학교 「AI 시대의 UX」 워크숍 실습용 스타터 앱입니다. 모든 팀이 같은 코드에서 시작해요.

> **안내** 앱에 나오는 병원(한빛대학교병원), 진료과, 의료진, 일정은 모두 **가상의 데이터**예요. 실제 병원이나 인물과 관계가 없어요. AI는 실제 언어 모델이지만, 이 앱의 추천은 의학적 진단이 아니에요. 실제 건강 문제에 사용하지 마세요.

## 바로가기

| | |
|---|---|
| 🎯 오늘의 과제 | https://eodiapa-ux-workshop.vercel.app/tips.html#start ← **먼저 읽어주세요** |
| 📄 과제 브리프 | [docs/BRIEF.md](docs/BRIEF.md) |
| 🚀 라이브 데모 | https://eodiapa-ux-workshop.vercel.app |
| 🎨 디자인 시스템 | [docs/design-system.md](docs/design-system.md) |
| 🍯 바이브 코딩 UX/UI 꿀팁 모음집 | https://eodiapa-ux-workshop.vercel.app/tips.html |
| 📝 마스터 프롬프트 템플릿 (내 팀 프로젝트용) | [템플릿](public/master-prompt-template.md) · [채운 예시](public/master-prompt-example.md) |

## 시작하기

**필요한 것:** Node.js 22 이상을 권장해요 (`node -v`로 확인). 20 버전이라면 20.19 이상이어야 해요.

```bash
git clone https://github.com/UHA-UX/eodiapa-ux-workshop.git
cd eodiapa-ux-workshop
npm install
npm run dev
```

터미널에 나오는 주소(보통 http://localhost:5173)를 브라우저에서 열면 돼요.

**API 키는 필요 없어요.** AI는 워크숍용 공용 서버를 거쳐 호출돼요. 인터넷 연결만 있으면 돼요. 공용 서버는 워크숍이 끝나면 꺼져요.

모바일 화면 기준으로 만들었어요. 브라우저 개발자 도구(F12)에서 기기 툴바를 켜고 **iPhone 12 Pro (390×844)** 정도로 맞춰서 보세요.

### 설치가 안 될 때

설치 없이 브라우저에서 바로 열 수 있어요.

https://stackblitz.com/github/UHA-UX/eodiapa-ux-workshop

## AI는 이렇게 동작해요

```
사용자가 적은 증상
   │
   ▼
src/ai/prompts.ts     지시문 — AI에게 무엇을 어떻게 답하라고 시키는 글   ← 고치는 곳
   │
   ▼
src/ai/client.ts      AI 연결 — 지시문과 증상을 AI 모델에 보내요        (그대로 둬요)
   │
   ▼
src/ai/assistant.ts   AI의 답(JSON)을 받아서 앱이 쓸 수 있게 정리해요    ← 항목을 추가하는 곳
   │
   ▼
src/screens/          화면 — 사용자에게 보여줘요                        ← 고치는 곳
```

지시문을 바꾸고 저장하면 바로 반영돼요. AI는 실제 모델이라 같은 증상에도 답이 조금씩 달라질 수 있어요.

## 사용자 흐름

```
홈 (증상 입력 · AI로 다듬기)
 → 추천 결과 (진료과 + 의료진 목록)
 → 일정 선택 (날짜 · 시간)
 → 진료받을 분 정보 입력
 → 예약 완료
내 예약 (우측 상단)
```

## 폴더 구조

```
src/
├── App.tsx              화면 전환과 예약 진행 상태
├── index.css            디자인 토큰(색상, 반경) — shadcn CSS 변수
├── ai/
│   ├── prompts.ts       AI 지시문 (시스템 프롬프트)
│   ├── assistant.ts     진료과 추천, 증상 글 다듬기
│   └── client.ts        AI 연결
├── components/
│   ├── Header.tsx       상단 바
│   ├── ScreenTitle.tsx  화면 제목
│   └── ui/              shadcn/ui 컴포넌트
├── screens/             화면 하나당 파일 하나
│   ├── Home.tsx
│   ├── Result.tsx
│   ├── Schedule.tsx
│   ├── PatientForm.tsx
│   ├── Done.tsx
│   └── MyBookings.tsx
├── data/
│   └── hospital.ts      병원 정보, 진료과, 의료진, 진료 시간 (가상 데이터)
└── lib/
    ├── format.ts        날짜, 시간, 전화번호 표시
    ├── storage.ts       예약 저장 (localStorage)
    └── utils.ts
api/
└── ai.js                워크숍용 공용 AI 서버 (Vercel에서만 동작)
public/
├── tips.html            꿀팁 모음집
├── prompts.html         지시문 전/후 해결 예시 (암호화됨, 수업 뒤 공개)
├── master-prompt-template.md   마스터 프롬프트 템플릿
└── master-prompt-example.md    채운 예시 (복습메이트)
docs/
├── BRIEF.md             과제 브리프
└── design-system.md     디자인 시스템 규칙
```

## 기술 스택

React 19 · Vite · TypeScript · Tailwind CSS v4 · [shadcn/ui](https://ui.shadcn.com)

예약 데이터는 브라우저의 `localStorage`에 저장돼요. 초기화하고 싶으면 개발자 도구 → Application → Local Storage에서 `eodiapa.bookings`를 지우세요.

### shadcn 컴포넌트 추가하기

`src/components/ui/`에 이미 여러 컴포넌트가 들어 있어요. 더 필요하면 이렇게 추가하세요.

```bash
npx shadcn@4.23.1 add <컴포넌트 이름>
```

## 명령어

| 명령어 | 하는 일 |
|---|---|
| `npm run dev` | 개발 서버 실행 |
| `npm run build` | 타입 검사 + 프로덕션 빌드 |
| `npm run preview` | 빌드 결과 미리보기 |
