'use client'

import { useEffect, useMemo, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { isAdminEmail, isLocalDevHost, verifiedEmail } from "@/lib/admins";
import { CATEGORY_LABELS, isCategory } from "@/lib/categories";

type PostOption = {
  id: number;
  title: string;
  source?: string | null;
  category?: string | null;
};

type AdminHeroOverrideProps = {
  slotId: string;
  currentHeroId: number | null;
  lockedUntil?: string | null;
  updatedAt?: string | null;
  adminChoice?: boolean | number | null;
  posts: PostOption[];
};

const formatDuration = (isoDate?: string | null) => {
  if (!isoDate) return "непознато време";
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.valueOf())) return "непознато време";

  const diffMs = Date.now() - parsed.getTime();
  const diffMinutes = Math.max(0, Math.floor(diffMs / 60000));
  const hours = Math.floor(diffMinutes / 60);
  const minutes = diffMinutes % 60;

  if (hours <= 0) return `${minutes} мин.`;
  if (hours < 24) return `${hours} ч. ${minutes} мин.`;
  const days = Math.floor(hours / 24);
  return `${days} д. ${hours % 24} ч.`;
};

const formatLockCountdown = (isoDate?: string | null) => {
  if (!isoDate) return null;
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.valueOf())) return null;
  const diffMs = parsed.getTime() - Date.now();
  if (diffMs <= 0) return null;
  const minutes = Math.ceil(diffMs / 60000);
  const mins = minutes % 60;
  const hours = Math.floor(minutes / 60);
  return hours > 0 ? `${hours} ч. ${mins} мин.` : `${mins} мин.`;
};

export const AdminHeroOverride = ({
  slotId,
  currentHeroId,
  lockedUntil,
  updatedAt,
  adminChoice,
  posts,
}: AdminHeroOverrideProps) => {
  const { user, isLoaded } = useUser();
  const [isLocal, setIsLocal] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(currentHeroId ?? null);
  const [isSaving, setIsSaving] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    setIsLocal(isLocalDevHost(window.location.host));
  }, []);

  const isAdmin = isAdminEmail(verifiedEmail(user ?? null)) || isLocal;
  const sortedPosts = useMemo(() => {
    const unique = new Map<number, PostOption>();
    posts.forEach((p) => {
      if (!p?.id) return;
      unique.set(p.id, p);
    });
    return Array.from(unique.values());
  }, [posts]);

  if (!isLoaded) return null;
  if (!isAdmin || sortedPosts.length === 0) return null;

  const lockCountdown = formatLockCountdown(lockedUntil);
  const isLocked = Boolean(lockCountdown);
  const sinceText = formatDuration(updatedAt);

  const handleOverride = async (force = false) => {
    if (!selectedId) return;
    setStatus(null);

    if (isLocked && !force) {
      const confirmed = window.confirm(
        `Изборот е заклучен уште ${lockCountdown}. Дали сакаш да ја смениш главната вест?`,
      );
      if (!confirmed) return;
      return handleOverride(true);
    }

    setIsSaving(true);
    try {
      const res = await fetch("/api/featured-slots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slotId, postId: selectedId, force: force || isLocked }),
      });

      if (res.status === 409) {
        const data = await res.json().catch(() => ({}));
        const msg =
          data?.lockedUntil && !force
            ? `Изборот е заклучен. Дали сакаш да ја смениш главната вест?`
            : "Изборот не е зачуван. Дали сакаш да пробаш повторно?";
        const confirmed = window.confirm(msg);
        if (confirmed) {
          return handleOverride(true);
        }
      }

      if (!res.ok) {
        setStatus("Не успеавме да ја смениме главната вест. Пробај повторно.");
        return;
      }
      setStatus("Главната вест е избрана. Изборот е заклучен 4 часа.");
    } catch {
      setStatus("Не успеавме да ја смениме главната вест. Пробај повторно.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <details className="border-b border-ink/20 text-sm text-ink">
      <summary className="w-fit cursor-pointer py-3 font-semibold hover:underline">
        Избери главна вест
      </summary>
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
        <p className="text-muted">
          {adminChoice ? "Рачен избор" : "Автоматски избор"}
          {updatedAt && ` · пред ${sinceText}`}
          {isLocked && ` · Заклучено уште ${lockCountdown}`}
        </p>
        <div className="flex w-full min-w-0 flex-wrap items-center gap-3 sm:w-auto">
          <select
            aria-label="Главна вест"
            value={selectedId ?? ""}
            onChange={(event) => setSelectedId(Number(event.target.value))}
            className="h-11 w-full min-w-0 border border-ink bg-surface px-2 sm:w-72"
          >
            {sortedPosts.map(post => (
              <option key={post.id} value={post.id}>
                {post.title}{post.source && post.source !== "Blog" ? ` · ${post.source}` : ""}
                {isCategory(post.category) ? ` (${CATEGORY_LABELS[post.category]})` : ""}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => handleOverride()}
            disabled={!selectedId || isSaving}
            className="min-h-11 border border-ink bg-ink px-4 py-2 font-bold text-paper hover:bg-accent hover:text-black disabled:opacity-50"
          >
            {isSaving ? "Се зачувува…" : "Зачувај го изборот"}
          </button>
        </div>
      </div>
      {status && <p role="status" className="pb-4">{status}</p>}
    </details>
  );
};
