'use client';

import { useState, useRef } from 'react';
import type { WorkshopInput } from '@/lib/types';

export default function WorkshopForm({
  onSubmit,
  loading,
}: {
  onSubmit: (input: WorkshopInput) => void;
  loading: boolean;
}) {
  const [title, setTitle] = useState('');
  const [instructor, setInstructor] = useState('');
  const [date, setDate] = useState('');
  const [venue, setVenue] = useState('');
  const [description, setDescription] = useState('');
  const [highlights, setHighlights] = useState('');
  const [coverPhoto, setCoverPhoto] = useState<string | null>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  function handleCoverPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setCoverPhoto(reader.result as string);
    reader.readAsDataURL(file);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit({ title, instructor, date, venue, description, highlights, coverPhoto, detailPhotos: [] });
  }

  const inputClass =
    'w-full border border-stone-200 rounded-xl px-4 py-3 text-sm text-stone-800 bg-white placeholder:text-stone-300 focus:outline-none focus:ring-2 focus:ring-rose-200 transition';
  const labelClass = 'block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-1.5';

  return (
    <div className="min-h-screen flex items-start justify-center py-12 px-4">
      <div className="w-full max-w-xl">
        {/* Header */}
        <div className="mb-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-rose-400 mb-2">
            Silentnight Studios
          </p>
          <h1 className="text-2xl font-serif text-stone-800">工作坊 Instagram 內容生成器</h1>
          <p className="mt-2 text-sm text-stone-400">填寫工作坊資料，自動生成輪播帖子</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Cover Photo */}
          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <label className={labelClass}>封面相片（選填）</label>
            <div
              onClick={() => coverInputRef.current?.click()}
              className="cursor-pointer border-2 border-dashed border-stone-200 rounded-xl overflow-hidden hover:border-rose-300 transition"
            >
              {coverPhoto ? (
                <img src={coverPhoto} alt="封面" className="w-full h-40 object-cover" />
              ) : (
                <div className="h-40 flex flex-col items-center justify-center text-stone-300 gap-2">
                  <span className="text-3xl">🖼</span>
                  <span className="text-sm">點擊上傳封面相片</span>
                </div>
              )}
            </div>
            <input
              ref={coverInputRef}
              type="file"
              accept="image/*"
              onChange={handleCoverPhoto}
              className="hidden"
            />
            {coverPhoto && (
              <button
                type="button"
                onClick={() => { setCoverPhoto(null); if (coverInputRef.current) coverInputRef.current.value = ''; }}
                className="mt-2 text-xs text-stone-400 hover:text-rose-400 transition"
              >
                移除相片
              </button>
            )}
          </div>

          {/* Main fields */}
          <div className="bg-white rounded-2xl p-5 shadow-sm space-y-4">
            <div>
              <label className={labelClass}>工作坊名稱 *</label>
              <input
                className={inputClass}
                placeholder="例：親子陶藝工作坊"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>導師 *</label>
                <input
                  className={inputClass}
                  placeholder="導師姓名"
                  value={instructor}
                  onChange={(e) => setInstructor(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className={labelClass}>日期 *</label>
                <input
                  className={inputClass}
                  placeholder="例：2026年7月5日"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>地點 *</label>
              <input
                className={inputClass}
                placeholder="例：中環荷里活道工作室"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                required
              />
            </div>
            <div>
              <label className={labelClass}>工作坊簡介 *</label>
              <textarea
                className={inputClass + ' resize-none'}
                rows={3}
                placeholder="簡單介紹工作坊內容和特色"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>
            <div>
              <label className={labelClass}>重點 / 學員將會學到 *</label>
              <textarea
                className={inputClass + ' resize-none'}
                rows={4}
                placeholder={'每行一個重點，例：\n• 掌握基礎拉坯技巧\n• 了解陶土特性\n• 完成個人作品'}
                value={highlights}
                onChange={(e) => setHighlights(e.target.value)}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-rose-500 py-4 text-sm font-semibold text-white hover:bg-rose-600 disabled:opacity-60 transition shadow-sm"
          >
            {loading ? '生成中…' : '✦ 生成輪播帖子'}
          </button>
        </form>
      </div>
    </div>
  );
}
