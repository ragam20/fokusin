export function EmptyOrbit() {
  return (
    <svg className="mx-auto mb-4 w-[110px] text-accent drop-shadow-[0_0_16px_color-mix(in_srgb,var(--accent)_35%,transparent)]" viewBox="-105 -65 210 130" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="planet" cx=".28" cy=".18" r=".85">
          <stop stopColor="#ebfbff" />
          <stop offset=".18" stopColor="currentColor" />
          <stop offset=".58" stopColor="#135293" />
          <stop offset=".9" stopColor="#091837" />
          <stop offset="1" stopColor="#4875b7" />
        </radialGradient>
        <linearGradient id="rings">
          <stop stopColor="currentColor" />
          <stop offset=".6" stopColor="#d6f7ff" />
          <stop offset="1" stopColor="#467edb" />
        </linearGradient>
      </defs>
      <g stroke="currentColor">
        <path d="M-58-42v12m-6-6h12M58 27v8m-4-4h8M84-19v6m-3-3h6" />
        <path d="M-81-7h2M-38 44h2M12-48h2M39 52h2M-96 21h2M95 6h2" strokeWidth="2" />
      </g>
      <g className="animate-[drift_8s_ease-in-out_infinite_alternate]">
        <g transform="rotate(-24)">
          <ellipse rx="91" ry="25" stroke="currentColor" opacity=".55" strokeDasharray="1 5" />
          <ellipse rx="74" ry="17" stroke="url(#rings)" opacity=".55" />
          <circle r="36" fill="url(#planet)" />
          <path d="M-35-9Q0 1 34-11M-30 19Q0 26 30 19" stroke="#b2efff" opacity=".17" strokeWidth="3" />
          <path d="M-74 0a74 17 0 0 0 148 0" stroke="url(#rings)" strokeWidth="2.5" />
          <path d="M-63 7a63 13 0 0 0 126 0" stroke="currentColor" />
          <circle cx="-82" cy="11" r="4" fill="url(#planet)" />
        </g>
        <circle cx="47" cy="-43" r="8" fill="url(#planet)" />
      </g>
    </svg>
  )
}
