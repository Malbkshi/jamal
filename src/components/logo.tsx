import Image from 'next/image';
import Link from 'next/link';

export default function Logo({ className = '', tone = 'ink' }: { className?: string; tone?: 'ink' | 'night' }) {
  return (
    <Link href="/" className={`flex shrink-0 items-center gap-2 sm:gap-3 ${className}`} aria-label="مركز منال الجمال، الصفحة الرئيسية">
      <Image src="/images/logo-mark.png" alt="" width={480} height={432} className="h-11 w-auto shrink-0 md:h-12" priority />
      <span className="flex flex-col whitespace-nowrap leading-tight">
        <span className={`font-display text-lg font-bold sm:text-xl ${tone === 'night' ? 'text-night-ink' : 'text-ink'}`}>منال الجمال</span>
        <span className={`hidden text-xs sm:block ${tone === 'night' ? 'text-night-muted' : 'text-ink-muted'}`}>للعناية بالبشرة والليزر</span>
      </span>
    </Link>
  );
}
