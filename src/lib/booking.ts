export function formatSlot(t: string) {
  const m = /^(\d{1,2}):(\d{2})/.exec(t);
  if (!m) return t;
  const h = Number(m[1]);
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${m[2]} ${h < 12 ? 'صباحاً' : 'مساءً'}`;
}

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export const bookingStatus: Record<BookingStatus, { label: string; cls: string }> = {
  pending: { label: 'بانتظار التأكيد', cls: 'bg-[var(--status-pending-paper)] text-[color:var(--status-pending-ink)]' },
  confirmed: { label: 'مؤكد', cls: 'bg-[var(--status-confirmed-paper)] text-[color:var(--status-confirmed-ink)]' },
  completed: { label: 'مكتمل', cls: 'bg-[var(--status-done-paper)] text-[color:var(--status-done-ink)]' },
  cancelled: { label: 'ملغي', cls: 'bg-[var(--status-cancelled-paper)] text-[color:var(--status-cancelled-ink)]' },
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
