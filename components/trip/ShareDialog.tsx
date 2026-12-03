"use client";

import { useEffect, useId, useState } from "react";
import { createShareLink, listShareLinks, revokeShareLink } from "@/app/actions/share";
import { Loader } from "@/components/ui/Loader";
import { Modal } from "@/components/ui/Modal";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { t } from "@/lib/i18n";
import type { Permission, ShareLink } from "@/lib/types";

function shareUrl(token: string) {
  const base = (process.env.NEXT_PUBLIC_APP_URL || window.location.origin).replace(/\/$/, "");
  return `${base}/share/${token}`;
}

/** Create, copy and revoke view/edit links. Owner only. */
export function ShareDialog({ tripId, open, onClose }: { tripId: string; open: boolean; onClose: () => void }) {
  const [links, setLinks] = useState<ShareLink[] | null>(null);
  const [permission, setPermission] = useState<Permission>("view");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const groupId = useId();

  useEffect(() => {
    if (!open) return;
    setError(null);
    listShareLinks(tripId).then((r) => (r.ok ? setLinks(r.data) : setError(r.error)));
  }, [open, tripId]);

  async function create() {
    setBusy(true);
    setError(null);
    const r = await createShareLink(tripId, permission);
    setBusy(false);
    if (r.ok) setLinks(r.data);
    else setError(r.error);
  }

  async function revoke(id: string) {
    if (!window.confirm(t.share.revokeConfirm)) return;
    const r = await revokeShareLink(tripId, id);
    if (r.ok) setLinks(r.data);
    else setError(r.error);
  }

  async function copy(link: ShareLink) {
    const url = shareUrl(link.token);
    try {
      if (navigator.share && /Mobi/i.test(navigator.userAgent)) {
        await navigator.share({ url });
      } else {
        await navigator.clipboard.writeText(url);
      }
      setCopiedId(link.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      window.prompt(t.share.copy, url);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={t.share.title}>
      <p className="text-sm text-slate-600">{t.share.intro}</p>

      <fieldset className="mt-4">
        <legend id={groupId} className="field-label">{t.share.permission}</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {(["view", "edit"] as const).map((p) => (
            <label
              key={p}
              className={`flex cursor-pointer gap-3 rounded-xl border p-3 ${
                permission === p ? "border-accent-500 bg-accent-50/60 ring-1 ring-accent-500" : "border-slate-200"
              }`}
            >
              <input
                type="radio"
                name="permission"
                value={p}
                checked={permission === p}
                onChange={() => setPermission(p)}
                className="mt-1 accent-accent-600"
              />
              <span>
                <span className="block text-sm font-medium">{p === "view" ? t.share.view : t.share.edit}</span>
                <span className="block text-xs text-slate-500">{p === "view" ? t.share.viewHint : t.share.editHint}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <PrimaryButton className="mt-3 w-full" onClick={create} loading={busy}>
        {t.share.create}
      </PrimaryButton>

      {error && <p role="alert" className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      <h3 className="mt-6 text-sm font-semibold text-slate-700">{t.share.active}</h3>
      {links === null ? (
        <Loader />
      ) : links.length === 0 ? (
        <p className="mt-2 text-sm text-slate-500">{t.share.none}</p>
      ) : (
        <ul className="mt-2 space-y-2">
          {links.map((link) => (
            <li key={link.id} className="rounded-xl border border-slate-200 p-3">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    link.permission === "edit" ? "bg-amber-50 text-amber-800" : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {link.permission === "edit" ? t.share.edit : t.share.view}
                </span>
                <div className="flex gap-1">
                  <PrimaryButton size="sm" variant="secondary" onClick={() => copy(link)}>
                    {copiedId === link.id ? t.share.copied : t.share.copy}
                  </PrimaryButton>
                  <PrimaryButton size="sm" variant="ghost" className="!text-red-600 hover:!bg-red-50" onClick={() => revoke(link.id)}>
                    {t.share.revoke}
                  </PrimaryButton>
                </div>
              </div>
              <input
                readOnly
                aria-label={t.share.copy}
                value={shareUrl(link.token)}
                onFocus={(e) => e.currentTarget.select()}
                className="mt-2 w-full truncate rounded-lg bg-slate-50 px-2 py-1.5 font-mono text-xs text-slate-600"
              />
            </li>
          ))}
        </ul>
      )}
      <span aria-live="polite" className="sr-only">{copiedId ? t.share.copied : ""}</span>
    </Modal>
  );
}
