"use client";

import { useRef } from "react";

/**
 * Next server actions neposílají kliknutý submit button jako běžný formulář,
 * proto intent ukládáme do hidden inputu ještě před nativním submitem.
 */
export function EditSubmitButtons() {
  const intentRef = useRef<HTMLInputElement>(null);

  function setIntent(value: "0" | "1") {
    if (intentRef.current) intentRef.current.value = value;
  }

  return (
    <>
      <input ref={intentRef} type="hidden" name="submit" value="0" />
      <button type="submit" onClick={() => setIntent("0")} className="btn-ghost text-sm">
        Uložit
      </button>
      <button type="submit" onClick={() => setIntent("1")} className="btn-primary text-sm">
        Odeslat ke kontrole
      </button>
    </>
  );
}
