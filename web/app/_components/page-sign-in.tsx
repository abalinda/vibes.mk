"use client";

import { SignInButton } from "@clerk/nextjs";

// Keep the trigger inside the client boundary. Clerk clones a single element
// and cannot attach its handler to a child streamed from a Server Component.
export function PageSignIn() {
  return (
    <SignInButton mode="modal">
      <button type="button" className="min-h-11 border border-ink bg-accent px-5 py-3 font-semibold text-black hover:underline">
        Најави се
      </button>
    </SignInButton>
  );
}
