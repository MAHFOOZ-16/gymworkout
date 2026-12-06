export function Section({
  label,
  children,
  className = "",
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={className}>
      <div className="section-label mb-3">{label}</div>
      {children}
    </section>
  );
}
