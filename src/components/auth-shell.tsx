import { Brand } from "./brand";

function AuthIllustration() {
  return (
    <svg className="auth-illustration" viewBox="0 0 600 520" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <circle cx="470" cy="90" r="44" fill="#ffd23a" stroke="#3d2b1f" strokeWidth="3" />
      <path d="M70 120c0-14 12-24 26-22 6-12 26-14 34-2 14-2 24 8 22 20 0 6-6 10-12 10H82c-8 0-12-2-12-6z" fill="#fff" />
      <path d="M300 70c0-10 9-17 19-16 5-9 19-10 25-1 10-1 17 6 16 14 0 5-4 7-9 7h-43c-5 0-8-1-8-4z" fill="#fff" />
      <path d="M0 330c120-60 230-56 330-24s190 24 270-16v230H0z" fill="#cdeab4" />
      <path d="M0 400c150-50 300-40 420-6s140 10 180-6v132H0z" fill="#b0dc96" stroke="#3d2b1f" strokeWidth="3" />
      <rect x="156" y="276" width="140" height="104" rx="6" fill="#fffaf0" stroke="#3d2b1f" strokeWidth="3" />
      <path d="M140 286l86-74 86 74c4 4 1 10-4 10H144c-5 0-8-6-4-10z" fill="#f59c7c" stroke="#3d2b1f" strokeWidth="3" strokeLinejoin="round" />
      <rect x="170" y="302" width="30" height="28" rx="4" fill="#cfeeff" stroke="#3d2b1f" strokeWidth="2.4" />
      <rect x="254" y="302" width="30" height="28" rx="4" fill="#cfeeff" stroke="#3d2b1f" strokeWidth="2.4" />
      <path d="M210 380v-40c0-9 7-16 16-16s16 7 16 16v40z" fill="#d9a36f" stroke="#3d2b1f" strokeWidth="2.6" />
      <path d="M226 346c-3-2.6-5-4.4-5-6.6 0-1.6 1.2-2.8 2.7-2.8 1 0 1.8.5 2.3 1.3.5-.8 1.3-1.3 2.3-1.3 1.5 0 2.7 1.2 2.7 2.8 0 2.2-2 4-5 6.6z" fill="#ff6d97" />
      <ellipse cx="430" cy="448" rx="110" ry="30" fill="#7fd0f5" stroke="#3d2b1f" strokeWidth="3" />
      <g transform="translate(392 386) scale(0.42)">
        <path d="M178 116c14 20 6 54-34 60l-54 0c-34 0-52-20-50-46 1-14 3-28-6-46 16 0 30 10 38 22 20-12 52-14 76-6z" fill="#fcd232" stroke="#3a2410" strokeWidth="6" strokeLinejoin="round" />
        <circle cx="150" cy="78" r="44" fill="#fcd232" stroke="#3a2410" strokeWidth="6" />
        <ellipse cx="140" cy="74" rx="8.5" ry="10.5" fill="#24150a" />
        <ellipse cx="171" cy="72" rx="7.5" ry="9.5" fill="#24150a" />
        <path d="M174 84c14-11 38-11 52 2-9 13-34 17-52 10-6-4-6-8 0-12z" fill="#f2741a" stroke="#3a2410" strokeWidth="6" strokeLinejoin="round" />
      </g>
      {[[60, 440, "#ff8fab"], [110, 470, "#ffd23a"], [330, 430, "#b9a8ff"], [560, 500, "#ff8fab"]].map(([x, y, color]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          <circle cx="-5" cy="0" r="5" fill={color as string} stroke="#3d2b1f" strokeWidth="1.6" />
          <circle cx="5" cy="0" r="5" fill={color as string} stroke="#3d2b1f" strokeWidth="1.6" />
          <circle cx="0" cy="-5" r="5" fill={color as string} stroke="#3d2b1f" strokeWidth="1.6" />
          <circle cx="0" cy="5" r="5" fill={color as string} stroke="#3d2b1f" strokeWidth="1.6" />
          <circle cx="0" cy="0" r="3" fill="#fff1c2" />
        </g>
      ))}
    </svg>
  );
}

export function AuthShell({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <main className="auth-layout">
      <div className="auth-art">
        <AuthIllustration />
        <Brand />
      </div>
      <section className="auth-content">{children}</section>
    </main>
  );
}
