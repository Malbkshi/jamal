import { tierFor, numberFmt } from '@/lib/loyalty';

export default function MembershipCard({
  name,
  points,
  lifetimePoints,
  code,
  className = '',
}: {
  name: string;
  points: number;
  lifetimePoints: number;
  code: string;
  className?: string;
}) {
  const tier = tierFor(lifetimePoints);
  return (
    <div
      className={`relative aspect-[1.6/1] w-full overflow-hidden rounded-2xl bg-gradient-to-br ${tier.card} p-6 text-white shadow-lift ${className}`}
    >
      <div className="absolute -left-10 -top-16 h-48 w-48 rounded-full bg-white/10" />
      <div className="absolute -bottom-20 left-16 h-56 w-56 rounded-full bg-white/10" />
      <div className="relative flex h-full flex-col">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-medium tracking-wider text-white/75">نادي الجمال</p>
            <p className="font-display text-lg font-bold">منال الجمال</p>
          </div>
          <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur">العضوية {tier.name}</span>
        </div>
        <div className="mt-auto">
          <p className="text-xs text-white/75">رصيد النقاط</p>
          <p className="font-display text-4xl font-bold leading-tight">{numberFmt.format(points)}</p>
          <div className="mt-2 flex items-end justify-between gap-2 text-sm">
            <span className="truncate font-semibold">{name}</span>
            <span dir="ltr" className="font-mono tracking-widest text-white/85">
              {code}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
