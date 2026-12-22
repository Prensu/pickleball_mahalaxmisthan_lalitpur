import Link from "next/link";
import { site } from "@/config/site";

export function Brand() {
  return (
    <Link className="brand" href="/" aria-label={site.name + " homepage"}>
      <svg width="56" height="45" viewBox="0 0 60 48" aria-hidden="true">
        <path
          d="m4 13 17-1-4 4H4a1.5 1.5 0 0 1 0-3Zm-3 10 15-1-1 4H1a1.5 1.5 0 0 1 0-3Zm5 10 10-.8 2 3.8H6a1.5 1.5 0 0 1 0-3Z"
          fill="currentColor"
        />
        <g transform="rotate(-28 36 24)">
          <circle cx="36" cy="24" r="20" fill="currentColor" />
          <g fill="var(--logo-hole, white)">
            <ellipse cx="31" cy="12.8" rx="4.6" ry="3.2" />
            <ellipse cx="45.3" cy="18.6" rx="3.6" ry="5" />
            <circle cx="32.6" cy="26.4" r="4.8" />
            <ellipse cx="42" cy="36.4" rx="4.3" ry="2.8" />
            <ellipse cx="23" cy="29" rx="2" ry="3.7" />
          </g>
        </g>
      </svg>
      <span>
        <strong>{site.wordmark[0]}</strong>
        <small>{site.wordmark[1]}</small>
      </span>
    </Link>
  );
}
