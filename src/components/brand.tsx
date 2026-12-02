import Link from "next/link";

export function Brand() {
  return (
    <Link className="brand" href="/universe" aria-label="Our Little Home">
      <svg className="brand-mark" viewBox="0 0 46 38" aria-hidden="true">
        <path d="M10 17h26v18H10z" fill="#fffaf0" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M5 19 23 5l18 14" fill="#f59c7c" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
        <path d="M23 31c-3-2.4-5-4.1-5-6.1 0-1.5 1.1-2.6 2.5-2.6 1 0 1.9.5 2.5 1.3.6-.8 1.5-1.3 2.5-1.3 1.4 0 2.5 1.1 2.5 2.6 0 2-2 3.7-5 6.1z" fill="#ff6d97" />
      </svg>
      <span>Our Little Home</span>
    </Link>
  );
}
