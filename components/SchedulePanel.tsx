'use client';

import { useState, useEffect } from 'react';

type Profile = { id: string; username: string };
type Status = 'idle' | 'loading' | 'success' | 'success-fallback' | 'error';

export default function SchedulePanel({
  onSchedule,
}: {
  onSchedule: (profileId: string, scheduledAt: string | null) => Promise<{ fallback?: boolean }>;
}) {
  const [open, setOpen] = useState(false);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [profilesError, setProfilesError] = useState<string | null>(null);
  const [profilesLoading, setProfilesLoading] = useState(false);
  const [selectedProfileId, setSelectedProfileId] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!open || profiles.length > 0 || profilesError) return;
    setProfilesLoading(true);
    fetch('/api/buffer/profiles')
      .then((r) => r.json())
      .then((data) => {
        if (data.error) {
          setProfilesError(data.error);
        } else {
          setProfiles(data);
          if (data.length > 0) setSelectedProfileId(data[0].id);
        }
      })
      .catch(() => setProfilesError('無法載入 Buffer 帳號'))
      .finally(() => setProfilesLoading(false));
  }, [open, profiles.length, profilesError]);

  async function handleSubmit(immediate: boolean) {
    if (!selectedProfileId) return;
    setStatus('loading');
    setErrorMessage('');
    try {
      const result = await onSchedule(
        selectedProfileId,
        immediate ? null : scheduledAt || null
      );
      setStatus(result.fallback ? 'success-fallback' : 'success');
    } catch (err) {
      setStatus('error');
      setErrorMessage(err instanceof Error ? err.message : '排程失敗，請稍後再試');
    }
  }

  // Minimum datetime: now + 10 minutes (Buffer requires future time)
  const minDatetime = new Date(Date.now() + 10 * 60 * 1000)
    .toISOString()
    .slice(0, 16);

  return (
    <div className="mt-6 rounded-2xl border border-stone-200 bg-white overflow-hidden shadow-sm">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-stone-50 transition-colors"
      >
        <span className="font-medium text-stone-700">
          📅 排程到 Instagram（Buffer）
        </span>
        <span className="text-stone-400 text-sm">{open ? '▲' : '▼'}</span>
      </button>

      {open && (
        <div className="px-6 pb-6 border-t border-stone-100">
          <div className="pt-5 space-y-4">
            {/* Profile selector */}
            <div>
              <label className="block text-sm font-medium text-stone-600 mb-1.5">
                Instagram 帳號
              </label>
              {profilesLoading && (
                <p className="text-sm text-stone-400">載入中…</p>
              )}
              {profilesError && (
                <p className="text-sm text-rose-500">{profilesError}</p>
              )}
              {!profilesLoading && !profilesError && profiles.length === 0 && (
                <p className="text-sm text-stone-400">
                  未找到 Instagram 帳號，請確認 Buffer 已連接 Instagram。
                </p>
              )}
              {profiles.length > 0 && (
                <select
                  value={selectedProfileId}
                  onChange={(e) => setSelectedProfileId(e.target.value)}
                  className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm text-stone-700 bg-white focus:outline-none focus:ring-2 focus:ring-rose-200"
                >
                  {profiles.map((p) => (
                    <option key={p.id} value={p.id}>
                      @{p.username}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Datetime picker */}
            <div>
              <label className="block text-sm font-medium text-stone-600 mb-1.5">
                排程時間（留空即加入隊列）
              </label>
              <input
                type="datetime-local"
                value={scheduledAt}
                min={minDatetime}
                onChange={(e) => setScheduledAt(e.target.value)}
                className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm text-stone-700 bg-white focus:outline-none focus:ring-2 focus:ring-rose-200"
              />
            </div>

            {/* Status feedback */}
            {status === 'success' && (
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700">
                ✓ 成功排程到 Buffer！
              </div>
            )}
            {status === 'success-fallback' && (
              <div className="rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-700">
                ✓ 已排程到 Buffer（僅封面圖片，Buffer 暫不支援輪播）
              </div>
            )}
            {status === 'error' && (
              <div className="rounded-lg bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
                ✗ {errorMessage}
              </div>
            )}

            {/* Action buttons */}
            {profiles.length > 0 && status !== 'success' && status !== 'success-fallback' && (
              <div className="flex gap-3 pt-1">
                <button
                  onClick={() => handleSubmit(true)}
                  disabled={status === 'loading'}
                  className="flex-1 rounded-xl border border-stone-300 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-50 transition-colors"
                >
                  {status === 'loading' ? '排程中…' : '立即發布'}
                </button>
                <button
                  onClick={() => handleSubmit(false)}
                  disabled={status === 'loading'}
                  className="flex-1 rounded-xl bg-rose-500 py-2.5 text-sm font-medium text-white hover:bg-rose-600 disabled:opacity-50 transition-colors"
                >
                  {status === 'loading' ? '排程中…' : '排程發布'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
