"use client";

import { useId, useRef } from "react";
import { RayBurst } from "./ray-burst";

const heading = "Како ги избираме вестите?";

export function AiDisclosure({ label }: { label: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`${label}. ${heading}`}
        title={heading}
        onClick={() => dialog.current?.showModal()}
        className="relative z-10 inline-flex min-h-11 items-center text-[0.8rem] font-bold tracking-[0.055em] uppercase focus-visible:outline-2"
      >
        <span className="flex items-center gap-1.5 bg-accent px-2.5 py-1.5 text-black hover:underline hover:underline-offset-2">
          <RayBurst className="size-5 shrink-0" />
          {label}
        </span>
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        onClick={(event) => { if (event.target === dialog.current) dialog.current?.close(); }}
        className="fixed inset-0 m-auto max-h-[90dvh] w-[min(30rem,90vw)] overflow-y-auto overscroll-contain border border-ink bg-paper text-left font-sans text-ink shadow-[8px_8px_0_var(--shadow-strong)] backdrop:bg-black/50"
      >
        <div className="p-5 sm:p-7">
          <div className="flex items-start justify-between gap-3">
            <h2 id={titleId} className="font-serif text-[1.8rem] leading-[1.1] font-bold">{heading}</h2>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              aria-label="Затвори"
              className="-mt-1.5 -mr-2 grid size-11 shrink-0 place-items-center hover:bg-ink/5"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" stroke="currentColor" strokeWidth="2">
                <path d="m5 5 14 14M19 5 5 19" />
              </svg>
            </button>
          </div>
          <p className="mt-4 leading-relaxed">
            Со помош на вештачка интелигенција избираме вести и подготвуваме кратки описи
            врз основа на насловите и достапните извадоци. Главната вест може да ја избере и уредник.
          </p>
          <p className="mt-3 leading-relaxed">Целиот текст можеш да го прочиташ на страницата на изворот.</p>
        </div>
      </dialog>
    </>
  );
}
