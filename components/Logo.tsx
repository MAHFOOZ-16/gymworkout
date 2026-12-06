import Link from "next/link";

export function Logo() {
  return (
    <Link href="/dashboard" className="brand-mark" aria-label="FitOS home">
      <span>Fit</span>
      <strong>OS</strong>
    </Link>
  );
}
