export function formatSlot(t: string) {
  const m = /^(\d{1,2}):(\d{2})/.exec(t);
  if (!m) return t;
  const h = Number(m[1]);
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${m[2]} ${h < 12 ? 'صباحاً' : 'مساءً'}`;
}

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export const bookingStatus: Record<BookingStatus, { label: string; cls: string }> = {
  pending: { label: 'بانتظار التأكيد', cls: 'bg-amber-50 text-amber-800' },
  confirmed: { label: 'مؤكد', cls: 'bg-sky-50 text-sky-800' },
  completed: { label: 'مكتمل', cls: 'bg-emerald-50 text-emerald-800' },
  cancelled: { label: 'ملغي', cls: 'bg-zinc-100 text-zinc-600' },
};

export interface Booking {
  id: string;
  customer_name: string;
  phone_number: string;
  booking_date: string;
  booking_time: string;
  service_ids: string[] | null;
  notes: string | null;
  status: BookingStatus;
  user_id: string | null;
  estimated_price: number | null;
  amount_paid: number | null;
  points_awarded: number;
  created_at: string;
}
