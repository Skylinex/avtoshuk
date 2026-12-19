"use client";
import Link, { type LinkProps } from "next/link";
import { trackEvent, type AnalyticsEventName } from "@/lib/analytics";

type TrackedLinkProps = LinkProps &
  Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps> & {
    eventName: AnalyticsEventName;
    eventParams?: Record<string, string | number>;
    children: React.ReactNode;
  };

export default function TrackedLink({
  eventName,
  eventParams,
  onClick,
  children,
  ...rest
}: TrackedLinkProps) {
  return (
    <Link
      {...rest}
      onClick={(e) => {
        trackEvent(eventName, eventParams);
        onClick?.(e);
      }}
    >
      {children}
    </Link>
  );
}
