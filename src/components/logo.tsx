import Image from 'next/image';
import Link from 'next/link';

export default function Logo({ className = '' }: { className?: string }) {
  return (
    <Link href="/" className={`flex items-center gap-3 ${className}`} aria-label="مركز منال الجمال — الرئيسية">
      <Image src="/images/logo.png" alt="" width={1133} height={952} className="h-12 w-auto md:h-14" priority />
      <span className="hidden flex-col leading-tight sm:flex">
        <span className="font-display text-lg font-bold text-ink">منال الجمال</span>
        <span className="text-xs text-ink-muted">للعناية بالبشرة والليزر</span>
      </span>
    </Link>
  );
}
