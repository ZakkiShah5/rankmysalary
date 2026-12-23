"use client";

import { track } from "@/lib/track";

type Props = React.AnchorHTMLAttributes<HTMLAnchorElement> & { event: string };

/** An outbound link that records the click as a named Analytics event. */
export default function TrackedLink({ event, children, ...rest }: Props) {
  return (
    <a target="_blank" rel="noopener" {...rest} onClick={() => track(event)}>
      {children}
    </a>
  );
}
