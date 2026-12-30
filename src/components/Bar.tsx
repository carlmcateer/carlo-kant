import type { ReactNode } from "react";

type Props = { back: string; backLabel: string; title: string; detail?: string; children?: ReactNode };

/** The strip at the top of every screen but Home. */
export function Bar({ back, backLabel, title, detail, children }: Props) {
  return (
    <header className="bar">
      <a href={back} aria-label={`Back to ${backLabel}`}>
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </a>
      <div>
        <div className="heading">
          <h1>{title}</h1>
          {children}
        </div>
        {detail && <p>{detail}</p>}
      </div>
    </header>
  );
}
