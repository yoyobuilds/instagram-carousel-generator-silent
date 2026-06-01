'use client';

import { useState } from 'react';
import WorkshopForm from '@/components/WorkshopForm';
import PreviewView from '@/components/PreviewView';
import type { WorkshopInput, GeneratedContent } from '@/lib/types';

type AppView = 'form' | 'preview';

export default function Home() {
  const [view, setView] = useState<AppView>('form');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [workshopInput, setWorkshopInput] = useState<WorkshopInput | null>(null);
  const [content, setContent] = useState<GeneratedContent | null>(null);

  async function handleGenerate(input: WorkshopInput) {
    setLoading(true);
    setError(null);
    setWorkshopInput(input);

    // Send only text fields to Claude; photos stay client-side
    const payload = { ...input, coverPhoto: undefined, detailPhotos: [] };

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || '生成失敗');
      }
      const data: GeneratedContent = await res.json();
      setContent(data);
      setView('preview');
    } catch (err) {
      setError(err instanceof Error ? err.message : '未知錯誤，請稍後再試');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen" style={{ background: '#F5F3EF' }}>
      {error && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-rose-100 text-rose-700 text-sm px-5 py-3 rounded-2xl shadow-lg max-w-sm text-center">
          {error}
          <button
            onClick={() => setError(null)}
            className="ml-3 text-rose-400 hover:text-rose-600"
          >
            ✕
          </button>
        </div>
      )}

      {view === 'form' && (
        <WorkshopForm onSubmit={handleGenerate} loading={loading} />
      )}

      {view === 'preview' && content && workshopInput && (
        <PreviewView
          content={content}
          input={workshopInput}
          onBack={() => setView('form')}
        />
      )}
    </main>
  );
}
