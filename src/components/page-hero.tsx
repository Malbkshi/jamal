/** Banner posture for inner pages: the head and one line, on the page's own paper, a hairline under. */
export default function PageHero({
  title,
  lead,
  children,
}: {
  /** Kept for call sites; no longer rendered (Hallmark 54, the eyebrow). */
  eyebrow?: string;
  title: string;
  lead?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="border-b border-line">
      <div className="container pb-14 pt-16 md:pb-20 md:pt-24">
        <h1 className="text-display font-bold">{title}</h1>
        {lead && <p className="lead mt-6 text-ink-soft">{lead}</p>}
        {children}
      </div>
    </section>
  );
}
