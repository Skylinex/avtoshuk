export function LogoMark({ className = "w-9 h-9" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="16" fill="#C6FF3D" />
      <circle cx="28.5" cy="28.5" r="16.5" stroke="#0B0B0F" strokeWidth="5" />
      <line
        x1="40.5"
        y1="40.5"
        x2="51"
        y2="51"
        stroke="#0B0B0F"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M18.5 31.5L20.8 23.6C21.3 21.9 22.8 20.8 24.6 20.8H32.4C34.2 20.8 35.7 21.9 36.2 23.6L38.5 31.5C39.2 31.8 39.6 32.5 39.6 33.3V35.5C39.6 36.6 38.7 37.5 37.6 37.5H36.6V39.2C36.6 39.9 36 40.5 35.3 40.5H33.5C32.8 40.5 32.2 39.9 32.2 39.2V37.5H24.8V39.2C24.8 39.9 24.2 40.5 23.5 40.5H21.7C21 40.5 20.4 39.9 20.4 39.2V37.5H19.4C18.3 37.5 17.4 36.6 17.4 35.5V33.3C17.4 32.5 17.8 31.8 18.5 31.5Z"
        fill="#0B0B0F"
      />
      <path
        d="M22.2 29.5L23.5 24.6C23.8 23.8 24.5 23.3 25.3 23.3H31.7C32.5 23.3 33.2 23.8 33.5 24.6L34.8 29.5H22.2Z"
        fill="#C6FF3D"
      />
      <rect x="20.2" y="32.4" width="4.4" height="2.6" rx="1.2" fill="#C6FF3D" />
      <rect x="32.4" y="32.4" width="4.4" height="2.6" rx="1.2" fill="#C6FF3D" />
    </svg>
  );
}

export default function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <LogoMark className={compact ? "w-7 h-7" : "w-9 h-9"} />
      <span className={`${compact ? "text-base" : "text-xl"} font-extrabold tracking-tight text-white`}>
        Авто<span className="text-[#C6FF3D]">шук</span>
      </span>
    </span>
  );
}
