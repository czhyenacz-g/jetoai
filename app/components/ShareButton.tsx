"use client";

import { useCallback, useState } from "react";

export function ShareButton({
  title,
  text,
  className = "",
}: {
  title: string;
  text?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  const share = useCallback(async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, text: text ?? title, url });
        return;
      } catch {
        /* Uživatel sdílení zrušil — zkusíme alespoň kopírování. */
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }, [title, text]);

  return (
    <button type="button" onClick={share} className={className}>
      {copied ? "Odkaz zkopírován" : "Sdílet"}
    </button>
  );
}
