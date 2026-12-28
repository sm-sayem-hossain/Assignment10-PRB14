import React from "react";

export function GreenBasketLogoMark({
  className = "w-8 h-8",
  dark = false,
}: {
  className?: string;
  dark?: boolean;
}) {
  const primary = dark ? "var(--bg)" : "var(--green)";
  const cutout = dark ? "var(--green)" : "var(--bg)";
  const accent = "var(--lime)";

  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Bold sweeping basket arch transforming into a sprouting leaf */}
      <path
        d="M11 16.5C11 11.2 14.5 8.5 19 9.5"
        stroke={primary}
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      {/* Signature fresh leaf accent growing directly off the handle apex */}
      <path
        d="M18 11.8C19.2 6.6 24.4 4 29.8 5.4C28.8 10.8 24.2 14 18.6 12.6L18 11.8Z"
        fill={accent}
      />
      {/* Bold minimal basket bowl (transparent background) */}
      <path
        d="M4.5 16.5H31.5L28.6 27.2C27.9 29.8 25.5 31.5 22.8 31.5H13.2C10.5 31.5 8.1 29.8 7.4 27.2L4.5 16.5Z"
        fill={primary}
      />
      {/* Subtle geometric smile/curve cutout for modern warmth */}
      <path
        d="M13 22.8C15.5 25.1 20.5 25.1 23 22.8"
        stroke={cutout}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function AssistantAvatarMark({
  className = "w-7 h-7",
  dark = true,
}: {
  className?: string;
  dark?: boolean;
}) {
  const body = dark ? "var(--bg)" : "var(--green)";
  const cut = dark ? "var(--green-dark)" : "var(--bg)";
  const accent = "var(--lime)";

  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Clean floating leaf-antenna accent */}
      <path
        d="M18 10.5C18.5 6.4 22.4 4.2 26.6 5.2C25.9 9.2 22.2 11.4 18 10.5Z"
        fill={accent}
      />
      {/* Friendly rounded assistant head/speech-bubble silhouette (transparent bg) */}
      <path
        d="M6.5 18.5C6.5 12.7 11.6 8.5 18 8.5C24.4 8.5 29.5 12.7 29.5 18.5C29.5 24.3 24.4 28.5 18 28.5C15.9 28.5 13.9 28 12.2 27.2L6.8 29.6L8.2 24.2C7.1 22.6 6.5 20.6 6.5 18.5Z"
        fill={body}
      />
      {/* Minimal expressive eyes */}
      <circle cx="14.1" cy="18.2" r="2.1" fill={cut} />
      <circle cx="21.9" cy="18.2" r="2.1" fill={cut} />
      {/* Subtle warm smile */}
      <path
        d="M15 22.3C16.2 23.6 19.8 23.6 21 22.3"
        stroke={cut}
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function GoogleMark({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export function EmptyBasketIllustration({ className = "w-36 h-36" }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 160" fill="none" className={className} aria-hidden="true">
      <circle cx="80" cy="82" r="58" fill="var(--card)" />
      <path
        d="M44 72H116L107.5 112C106.5 116.5 102.6 119.5 98 119.5H62C57.4 119.5 53.5 116.5 52.5 112L44 72Z"
        fill="var(--bg)"
        stroke="var(--lime)"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M58 72C58 55 67 44 80 44C93 44 102 55 102 72"
        stroke="var(--lime)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path d="M64 88V103M80 86V105M96 88V103" stroke="var(--mute)" strokeWidth="2" strokeLinecap="round" />
      <path
        d="M107 49C113 42 122 41 127 46C124 53 116 57 108 55"
        fill="var(--green)"
        stroke="var(--lime)"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="42" cy="48" r="3" fill="var(--lime)" opacity="0.55" />
      <circle cx="122" cy="110" r="2.5" fill="var(--lime)" opacity="0.35" />
    </svg>
  );
}

export function EmptySearchIllustration({ className = "w-36 h-36" }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 160" fill="none" className={className} aria-hidden="true">
      <circle cx="80" cy="80" r="58" fill="var(--card)" />
      <circle cx="72" cy="72" r="28" fill="var(--bg)" stroke="var(--lime)" strokeWidth="2.4" />
      <path d="M93 93L116 116" stroke="var(--lime)" strokeWidth="4" strokeLinecap="round" />
      <path
        d="M64 72C64 65 71 60 79 62C78 70 72 76 64 72Z"
        fill="var(--green)"
        stroke="var(--lime)"
        strokeWidth="1.6"
      />
      <circle cx="116" cy="50" r="3" fill="var(--lime)" opacity="0.45" />
    </svg>
  );
}

export function EmptyOrdersIllustration({ className = "w-36 h-36" }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 160" fill="none" className={className} aria-hidden="true">
      <circle cx="80" cy="80" r="58" fill="var(--card)" />
      <rect x="48" y="44" width="64" height="74" rx="14" fill="var(--bg)" stroke="var(--lime)" strokeWidth="2.4" />
      <path d="M62 66H98M62 80H90M62 94H82" stroke="var(--mute)" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="104" cy="102" r="14" fill="var(--green)" />
      <path d="M98 102L102 106L110 98" stroke="var(--lime)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ErrorHarvestIllustration({ className = "w-44 h-44" }: { className?: string }) {
  return (
    <svg viewBox="0 0 180 180" fill="none" className={className} aria-hidden="true">
      <circle cx="90" cy="90" r="70" fill="var(--card)" />
      <path
        d="M52 104C52 80 70 62 90 62C110 62 128 80 128 104"
        stroke="var(--lime)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeDasharray="6 6"
      />
      <rect x="58" y="88" width="64" height="40" rx="12" fill="var(--bg)" stroke="var(--lime)" strokeWidth="2.4" />
      <path d="M82 108H98" stroke="var(--lime)" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M74 102V104M106 102V104" stroke="var(--lime)" strokeWidth="2.6" strokeLinecap="round" />
      <path
        d="M88 52C95 41 108 39 114 46C110 55 99 60 88 56"
        fill="var(--green)"
        stroke="var(--lime)"
        strokeWidth="1.8"
      />
    </svg>
  );
}
