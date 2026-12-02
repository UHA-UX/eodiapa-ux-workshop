import type { Department } from '@/data/hospital'

export type Booking = {
  id: string
  doctorId: string
  doctorName: string
  department: Department
  datetime: string
  patient: {
    name: string
    birth: string
    phone: string
    visitType: 'first' | 'return'
  }
  memo: string
  status: 'CONFIRMED' | 'CANCELLED'
  createdAt: string
}

const KEY = 'eodiapa.bookings'

const isStr = (v: unknown): v is string => typeof v === 'string'

// datetime 에 'T' 가 없으면 날짜 포맷에서 오류가 나요.
function isBooking(v: unknown): v is Booking {
  const b = v as Booking | null
  return (
    typeof b === 'object' &&
    b !== null &&
    [b.id, b.doctorId, b.doctorName, b.department, b.memo, b.status, b.createdAt].every(isStr) &&
    isStr(b.datetime) &&
    b.datetime.includes('T') &&
    typeof b.patient === 'object' &&
    b.patient !== null &&
    [b.patient.name, b.patient.birth, b.patient.phone, b.patient.visitType].every(isStr)
  )
}

export function getBookings(): Booking[] {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(list) ? list.filter(isBooking) : []
  } catch {
    return []
  }
}

export function saveBooking(b: Booking) {
  localStorage.setItem(KEY, JSON.stringify([...getBookings(), b]))
}

export function removeBooking(id: string) {
  localStorage.setItem(KEY, JSON.stringify(getBookings().filter((b) => b.id !== id)))
}
