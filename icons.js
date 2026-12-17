(function (global) {
  const SmartRoom = (global.SmartRoom = global.SmartRoom || {});

  const ICONS = {
    brandHouse: `
      <svg viewBox="0 0 48 48" width="38" height="38" fill="none">
        <defs>
          <filter id="glowP" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.2" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <g filter="url(#glowP)" stroke="#f5f3ff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
          <path d="M8 22L24 9l16 13v16a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3V22z" />
          <path d="M17.5 28.5a9.5 9.5 0 0 1 13 0" stroke="#c084fc" />
          <path d="M20.5 32a5.5 5.5 0 0 1 7 0" stroke="#c084fc" />
          <circle cx="24" cy="35.5" r="1.4" fill="#e9d5ff" stroke="none" />
        </g>
      </svg>
    `,
    bellOutline: `
      <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>
    `,
    gear: `
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.79 1 1.44 1.07H21a2 2 0 0 1 0 4h-.09c-.65.07-1.18.47-1.51 1z" />
      </svg>
    `,
    chevronLeft: `
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="15 18 9 12 15 6" />
      </svg>
    `,
    chevronRight: `
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="9 18 15 12 9 6" />
      </svg>
    `,
    refresh: `
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="23 4 23 10 17 10" />
        <polyline points="1 20 1 14 7 14" />
        <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
      </svg>
    `,
    thermometerPurple: `
      <svg viewBox="0 0 40 40" width="34" height="34" fill="none">
        <path d="M20 5a4 4 0 0 0-4 4v13.2a7 7 0 1 0 8 0V9a4 4 0 0 0-4-4z" stroke="#c084fc" stroke-width="2.5" fill="rgba(168,85,247,0.22)" />
        <circle cx="20" cy="28" r="3.8" fill="#c084fc" />
        <line x1="20" y1="14" x2="20" y2="25" stroke="#e9d5ff" stroke-width="2.5" stroke-linecap="round" />
        <line x1="25" y1="11" x2="28" y2="11" stroke="#a855f7" stroke-width="2" stroke-linecap="round" />
        <line x1="25" y1="15" x2="28" y2="15" stroke="#a855f7" stroke-width="2" stroke-linecap="round" />
        <line x1="25" y1="19" x2="28" y2="19" stroke="#a855f7" stroke-width="2" stroke-linecap="round" />
      </svg>
    `,
    thermometerRed: `
      <svg viewBox="0 0 40 40" width="32" height="32" fill="none">
        <path d="M18 5a4 4 0 0 0-4 4v13.2a7 7 0 1 0 8 0V9a4 4 0 0 0-4-4z" stroke="#fb7185" stroke-width="2.5" fill="rgba(244,63,94,0.25)" />
        <circle cx="18" cy="28" r="3.8" fill="#f43f5e" />
        <line x1="18" y1="11" x2="18" y2="25" stroke="#fda4af" stroke-width="2.5" stroke-linecap="round" />
        <line x1="23" y1="11" x2="27" y2="11" stroke="#fb7185" stroke-width="2" stroke-linecap="round" />
        <line x1="23" y1="15" x2="27" y2="15" stroke="#fb7185" stroke-width="2" stroke-linecap="round" />
        <line x1="23" y1="19" x2="27" y2="19" stroke="#fb7185" stroke-width="2" stroke-linecap="round" />
      </svg>
    `,
    droplet: `
      <svg viewBox="0 0 40 40" width="34" height="34" fill="none">
        <path d="M20 5C20 5 9.5 17.5 9.5 24.5a10.5 10.5 0 0 0 21 0C30.5 17.5 20 5 20 5z" stroke="#38bdf8" stroke-width="2.5" fill="rgba(56,189,248,0.24)" />
        <path d="M15.5 24.5a4.5 4.5 0 0 0 4.5 4.5" stroke="#bae6fd" stroke-width="2.2" stroke-linecap="round" />
      </svg>
    `,
    lightbulb: `
      <svg viewBox="0 0 40 40" width="32" height="32" fill="none">
        <circle cx="20" cy="17" r="10.5" fill="rgba(250,204,21,0.22)" />
        <path d="M20 7a9.5 9.5 0 0 0-6 16.9c1 .8 1.7 1.9 1.9 3.1h8.2c.2-1.2.9-2.3 1.9-3.1A9.5 9.5 0 0 0 20 7z" fill="#fde047" stroke="#fef08a" stroke-width="1.5" />
        <rect x="16.5" y="28.5" width="7" height="2.4" rx="1.2" fill="#cbd5e1" />
        <rect x="17.5" y="32" width="5" height="2.2" rx="1.1" fill="#94a3b8" />
      </svg>
    `,
    lightbulbOff: `
      <svg viewBox="0 0 40 40" width="32" height="32" fill="none">
        <path d="M20 7a9.5 9.5 0 0 0-6 16.9c1 .8 1.7 1.9 1.9 3.1h8.2c.2-1.2.9-2.3 1.9-3.1A9.5 9.5 0 0 0 20 7z" fill="rgba(148,163,184,0.25)" stroke="#94a3b8" stroke-width="1.8" />
        <rect x="16.5" y="28.5" width="7" height="2.4" rx="1.2" fill="#64748b" />
        <rect x="17.5" y="32" width="5" height="2.2" rx="1.1" fill="#475569" />
      </svg>
    `,
    ac: `
      <svg viewBox="0 0 40 40" width="32" height="32" fill="none">
        <rect x="5" y="10" width="30" height="14" rx="3.5" fill="rgba(196,181,253,0.9)" stroke="#e9d5ff" stroke-width="1.2" />
        <rect x="9" y="19" width="22" height="2.2" rx="1.1" fill="#5b21b6" />
        <circle cx="30" cy="14" r="1.4" fill="#38bdf8" />
        <path d="M12 26c-1 2.2 0 4-1 6M17 26c-1 2.2 0 4-1 6M23 26c1 2.2 0 4 1 6M28 26c1 2.2 0 4 1 6" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round" />
      </svg>
    `,
    fan: `
      <svg viewBox="0 0 40 40" width="32" height="32" fill="none">
        <path d="M20 20c-1-6 3-11 7-9s1 7-7 9z" fill="#60a5fa" />
        <path d="M20 20c6-1 11 3 9 7s-7 1-9-7z" fill="#3b82f6" />
        <path d="M20 20c1 6-3 11-7 9s-1-7 7-9z" fill="#60a5fa" />
        <path d="M20 20c-6 1-11-3-9-7s7-1 9 7z" fill="#93c5fd" />
        <circle cx="20" cy="20" r="3.4" fill="#e0f2fe" stroke="#3b82f6" stroke-width="1.4" />
      </svg>
    `,
    cctv: `
      <svg viewBox="0 0 40 40" width="32" height="32" fill="none">
        <rect x="8" y="11" width="22" height="14" rx="4" transform="rotate(-10 8 11)" fill="#ddd6fe" stroke="#f5f3ff" stroke-width="1.2" />
        <circle cx="24" cy="17" r="4.5" fill="#1e1b4b" stroke="#a855f7" stroke-width="1.6" />
        <circle cx="24" cy="17" r="1.8" fill="#38bdf8" />
        <path d="M14 25v6h8" stroke="#c4b5fd" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    `,
    lock: `
      <svg viewBox="0 0 40 40" width="32" height="32" fill="none">
        <path d="M14 17v-4a6 6 0 0 1 12 0v4" stroke="#e2e8f0" stroke-width="2.8" stroke-linecap="round" />
        <rect x="10" y="17" width="20" height="16" rx="4" fill="linear-gradient(#c4b5fd,#8b5cf6)" stroke="#e9d5ff" stroke-width="1.4" style="fill:#c4b5fd" />
        <circle cx="20" cy="24" r="2.2" fill="#1e1b4b" />
        <path d="M20 25.5v3.5" stroke="#1e1b4b" stroke-width="2.2" stroke-linecap="round" />
      </svg>
    `,
    modeGrid: `
      <svg viewBox="0 0 36 36" width="30" height="30" fill="none">
        <rect x="5" y="5" width="11" height="11" rx="3" fill="#e9d5ff" />
        <rect x="20" y="5" width="11" height="11" rx="3" fill="#a855f7" />
        <rect x="5" y="20" width="11" height="11" rx="3" fill="#c084fc" />
        <rect x="20" y="20" width="11" height="11" rx="3" fill="#f3e8ff" />
      </svg>
    `,
    bellGlow: `
      <svg viewBox="0 0 48 48" width="40" height="40" fill="none">
        <path d="M24 8a10 10 0 0 0-10 10c0 9-4 12-4 12h28s-4-3-4-12a10 10 0 0 0-10-10z" fill="rgba(168,85,247,0.45)" stroke="#d8b4fe" stroke-width="2.4" stroke-linejoin="round" />
        <path d="M20.5 34a3.5 3.5 0 0 0 7 0" stroke="#e9d5ff" stroke-width="2.4" stroke-linecap="round" />
        <circle cx="11" cy="14" r="1.2" fill="#f0abfc" />
        <circle cx="37" cy="15" r="1.5" fill="#c084fc" />
      </svg>
    `,
    shieldCheck: `
      <svg viewBox="0 0 40 40" width="32" height="32" fill="none">
        <path d="M20 5l12 4.5v9.5c0 8-5.2 13.8-12 16-6.8-2.2-12-8-12-16V9.5L20 5z" fill="rgba(34,197,94,0.22)" stroke="#22c55e" stroke-width="2.4" stroke-linejoin="round" />
        <polyline points="14.5 20 18.5 24 26 16" stroke="#86efac" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    `,
    wrench: `
      <svg viewBox="0 0 40 40" width="32" height="32" fill="none">
        <path d="M27.5 8.5a6.5 6.5 0 0 0-8.2 8.2L10 26a2.8 2.8 0 0 0 4 4l9.3-9.3a6.5 6.5 0 0 0 8.2-8.2l-3.6 3.6-4-4 3.6-3.6z" fill="rgba(245,158,11,0.25)" stroke="#f59e0b" stroke-width="2.2" stroke-linejoin="round" />
        <path d="M12 11l17 17" stroke="#fbbf24" stroke-width="2.2" stroke-linecap="round" opacity="0.7" />
      </svg>
    `,
    batteryAlert: `
      <svg viewBox="0 0 36 36" width="28" height="28" fill="none">
        <rect x="11" y="8" width="14" height="22" rx="3" fill="rgba(34,197,94,0.22)" stroke="#4ade80" stroke-width="2" />
        <rect x="15" y="5" width="6" height="3" rx="1" fill="#4ade80" />
        <line x1="18" y1="14" x2="18" y2="20" stroke="#fff" stroke-width="2.2" stroke-linecap="round" />
        <circle cx="18" cy="24" r="1.3" fill="#fff" />
      </svg>
    `,
    router: `
      <svg viewBox="0 0 40 40" width="32" height="32" fill="none">
        <rect x="7" y="22" width="26" height="10" rx="3" fill="rgba(139,92,246,0.35)" stroke="#a855f7" stroke-width="2.2" />
        <line x1="13" y1="22" x2="11" y2="12" stroke="#c084fc" stroke-width="2.2" stroke-linecap="round" />
        <line x1="27" y1="22" x2="29" y2="12" stroke="#c084fc" stroke-width="2.2" stroke-linecap="round" />
        <path d="M15 14a7 7 0 0 1 10 0" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" />
        <circle cx="13" cy="27" r="1.5" fill="#38bdf8" />
        <circle cx="18" cy="27" r="1.5" fill="#c084fc" />
      </svg>
    `,
    homeNeon: `
      <svg viewBox="0 0 40 40" width="32" height="32" fill="none">
        <path d="M7 19L20 8l13 11v12a2.5 2.5 0 0 1-2.5 2.5H9.5A2.5 2.5 0 0 1 7 31V19z" fill="rgba(139,92,246,0.38)" stroke="#a855f7" stroke-width="2.3" stroke-linejoin="round" />
        <rect x="16.5" y="22" width="7" height="11.5" rx="1.5" fill="#140834" stroke="#c084fc" stroke-width="1.5" />
      </svg>
    `,
    shieldLock: `
      <svg viewBox="0 0 40 40" width="32" height="32" fill="none">
        <path d="M20 5l12 4.5v9.5c0 8-5.2 13.8-12 16-6.8-2.2-12-8-12-16V9.5L20 5z" fill="rgba(139,92,246,0.28)" stroke="#a855f7" stroke-width="2.2" stroke-linejoin="round" />
        <rect x="15.5" y="18.5" width="9" height="7.5" rx="2" fill="#c4b5fd" />
        <path d="M17.5 18.5v-2a2.5 2.5 0 0 1 5 0v2" stroke="#e9d5ff" stroke-width="1.8" />
      </svg>
    `,
    gearNeon: `
      <svg viewBox="0 0 40 40" width="32" height="32" fill="none">
        <circle cx="20" cy="20" r="10" fill="rgba(168,85,247,0.32)" stroke="#a855f7" stroke-width="2.4" stroke-dasharray="4 2.5" />
        <circle cx="20" cy="20" r="4.5" fill="#140834" stroke="#e9d5ff" stroke-width="2" />
      </svg>
    `,
    book: `
      <svg viewBox="0 0 40 40" width="32" height="32" fill="none">
        <path d="M8 10c4 0 8 1.5 12 4 4-2.5 8-4 12-4v19c-4 0-8 1.5-12 4-4-2.5-8-4-12-4V10z" fill="rgba(139,92,246,0.32)" stroke="#a855f7" stroke-width="2.2" stroke-linejoin="round" />
        <line x1="20" y1="14" x2="20" y2="33" stroke="#d8b4fe" stroke-width="2" />
      </svg>
    `,
    headset: `
      <svg viewBox="0 0 40 40" width="32" height="32" fill="none">
        <path d="M10 21v-2a10 10 0 0 1 20 0v2" stroke="#c084fc" stroke-width="2.6" stroke-linecap="round" />
        <rect x="7" y="19" width="5" height="9" rx="2.5" fill="#a855f7" />
        <rect x="28" y="19" width="5" height="9" rx="2.5" fill="#a855f7" />
        <path d="M30 28c0 3-3 5-8 5" stroke="#d8b4fe" stroke-width="2" stroke-linecap="round" />
      </svg>
    `,
    userAvatar: `
      <svg viewBox="0 0 40 40" width="32" height="32" fill="none">
        <circle cx="20" cy="14" r="6" fill="#c084fc" />
        <path d="M9 32c1-5.5 5.5-8.5 11-8.5s10 3 11 8.5" fill="#a855f7" />
      </svg>
    `,
    trash: `
      <svg viewBox="0 0 36 36" width="26" height="26" fill="none">
        <path d="M9 11h18l-1.5 16a2.5 2.5 0 0 1-2.5 2.3H13a2.5 2.5 0 0 1-2.5-2.3L9 11z" fill="rgba(168,85,247,0.28)" stroke="#c084fc" stroke-width="2" />
        <path d="M7 11h22M14 11V8.5A1.5 1.5 0 0 1 15.5 7h5A1.5 1.5 0 0 1 22 8.5V11" stroke="#d8b4fe" stroke-width="2" stroke-linecap="round" />
      </svg>
    `,
    clock: `
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#c084fc" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="9" />
        <polyline points="12 7 12 12 15.5 14" />
      </svg>
    `,
    calendar: `
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="3" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </svg>
    `,
    navHome: `
      <svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor">
        <path d="M12 3L3 10.5V20a1 1 0 0 0 1 1h5.5v-6h5v6H20a1 1 0 0 0 1-1v-9.5L12 3z" />
      </svg>
    `,
    navStats: `
      <svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor">
        <rect x="4" y="12" width="4" height="8" rx="1.2" />
        <rect x="10" y="7" width="4" height="13" rx="1.2" />
        <rect x="16" y="4" width="4" height="16" rx="1.2" />
      </svg>
    `,
    navSchedule: `
      <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
        <rect x="3" y="4" width="18" height="17" rx="3" />
        <line x1="8" y1="2.5" x2="8" y2="6" />
        <line x1="16" y1="2.5" x2="16" y2="6" />
        <line x1="3" y1="9.5" x2="21" y2="9.5" />
        <circle cx="8.5" cy="14" r="1" fill="currentColor" />
        <circle cx="12" cy="14" r="1" fill="currentColor" />
        <circle cx="15.5" cy="14" r="1" fill="currentColor" />
      </svg>
    `,
    navMore: `
      <svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor">
        <rect x="4" y="4" width="7" height="7" rx="2" />
        <rect x="13" y="4" width="7" height="7" rx="2" />
        <rect x="4" y="13" width="7" height="7" rx="2" />
        <rect x="13" y="13" width="7" height="7" rx="2" />
      </svg>
    `,
    genericPlug: `
      <svg viewBox="0 0 40 40" width="32" height="32" fill="none">
        <rect x="9" y="9" width="22" height="22" rx="6" fill="rgba(168,85,247,0.28)" stroke="#c084fc" stroke-width="2" />
        <circle cx="16" cy="20" r="2" fill="#e9d5ff" />
        <circle cx="24" cy="20" r="2" fill="#e9d5ff" />
      </svg>
    `,
    pmSensor: `
      <svg viewBox="0 0 40 40" width="32" height="32" fill="none">
        <path d="M10 24a6 6 0 0 1 1.4-11.8A7.5 7.5 0 0 1 26 11a5.5 5.5 0 0 1 4 9.5" stroke="#22d3ee" stroke-width="2.3" stroke-linecap="round" fill="rgba(34,211,238,0.16)" />
        <circle cx="15" cy="28" r="1.8" fill="#67e8f9" />
        <circle cx="21" cy="25" r="2.2" fill="#a855f7" />
        <circle cx="26" cy="29" r="1.6" fill="#38bdf8" />
        <circle cx="30" cy="24" r="1.3" fill="#c084fc" />
      </svg>
    `,
    purifier: `
      <svg viewBox="0 0 40 40" width="32" height="32" fill="none">
        <rect x="11" y="7" width="18" height="26" rx="5" fill="rgba(56,189,248,0.2)" stroke="#38bdf8" stroke-width="2" />
        <circle cx="20" cy="17" r="4.5" stroke="#bae6fd" stroke-width="1.8" fill="rgba(14,165,233,0.35)" />
        <path d="M15 26h10M15 29h10" stroke="#7dd3fc" stroke-width="1.8" stroke-linecap="round" />
      </svg>
    `
  };

  SmartRoom.icon = function (name) {
    return ICONS[name] || ICONS.genericPlug;
  };
})(window);
