export default function Logo({
  compact = false,
  inverted = false,
}: {
  compact?: boolean;
  inverted?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={compact ? 28 : 34}
        height={compact ? 28 : 34}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <rect width="64" height="64" rx="16" fill={inverted ? "#172B42" : "#101C2C"} />
        <circle cx="28" cy="28" r="15" stroke="#168FE0" strokeWidth="4.5" />
        <line
          x1="39.5"
          y1="39.5"
          x2="51"
          y2="51"
          stroke="#168FE0"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M17.5 31L20.5 23.8C21 22.7 22 22 23.2 22H32.8C34 22 35 22.7 35.5 23.8L38.5 31"
          stroke="#FFFFFF"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M16.5 31H39.5V34C39.5 34.8 38.8 35.5 38 35.5H18C17.2 35.5 16.5 34.8 16.5 34V31Z"
          fill="#FFFFFF"
        />
        <circle cx="21.5" cy="33.2" r="1.4" fill="#101C2C" />
        <circle cx="34.5" cy="33.2" r="1.4" fill="#101C2C" />
      </svg>
      <span
        className={`font-extrabold tracking-tight leading-none ${
          compact ? "text-base" : "text-lg"
        } ${inverted ? "text-white" : "text-[#101C2C]"}`}
        style={{ fontFamily: "var(--font-manrope), var(--font-inter), sans-serif" }}
      >
        Авто<span className="text-[#168FE0]">шук</span>
      </span>
    </span>
  );
}
