'use client';

import { useRef } from 'react';
import html2canvas from 'html2canvas';
import type { WorkshopInput, GeneratedContent } from '@/lib/types';
import SchedulePanel from './SchedulePanel';

// Captures a slide element as a base64 PNG data URL
async function captureSlideAsBase64(el: HTMLElement): Promise<string> {
  const canvas = await html2canvas(el, { useCORS: true, scale: 4, logging: false });
  return canvas.toDataURL('image/png');
}

// Triggers a PNG download for a single slide
async function downloadSlide(el: HTMLElement, filename: string) {
  const dataUrl = await captureSlideAsBase64(el);
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  a.click();
}

// Slide dimensions: 270px display, 1080px captured (scale: 4)
const SLIDE_SIZE = 270;

function CoverSlide({ input }: { input: WorkshopInput }) {
  return (
    <div
      style={{
        width: SLIDE_SIZE,
        height: SLIDE_SIZE,
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: '#2C1F18',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 28,
        boxSizing: 'border-box',
        flexShrink: 0,
      }}
    >
      {input.coverPhoto && (
        <img
          src={input.coverPhoto}
          alt=""
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: 0.35,
          }}
        />
      )}
      <div style={{ position: 'relative', textAlign: 'center' }}>
        <p style={{ fontFamily: "'Noto Sans TC', sans-serif", fontSize: 9, color: '#E8C4B8', letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 12 }}>
          WORKSHOP
        </p>
        <h2 style={{ fontFamily: "'Noto Serif TC', serif", fontSize: 20, fontWeight: 700, color: '#F5F3EF', lineHeight: 1.3, marginBottom: 16 }}>
          {input.title}
        </h2>
        <div style={{ width: 32, height: 1.5, backgroundColor: '#E8C4B8', margin: '0 auto 16px' }} />
        <p style={{ fontFamily: "'Noto Sans TC', sans-serif", fontSize: 10, color: '#D4B5A5', marginBottom: 6 }}>
          {input.instructor}
        </p>
        <p style={{ fontFamily: "'Noto Sans TC', sans-serif", fontSize: 9, color: '#B09080' }}>
          {input.date}　{input.venue}
        </p>
      </div>
    </div>
  );
}

function ContentSlide({
  heading,
  body,
  index,
}: {
  heading: string;
  body: string;
  index: number;
}) {
  const palettes = [
    { bg: '#F5F3EF', accent: '#C9857A', text: '#2C1F18', sub: '#7A6358' },
    { bg: '#EDE8E3', accent: '#A67C72', text: '#2C1F18', sub: '#7A6358' },
    { bg: '#3D2B24', accent: '#E8C4B8', text: '#F5F3EF', sub: '#C9A898' },
  ];
  const p = palettes[index % palettes.length];

  return (
    <div
      style={{
        width: SLIDE_SIZE,
        height: SLIDE_SIZE,
        backgroundColor: p.bg,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: 28,
        boxSizing: 'border-box',
        flexShrink: 0,
      }}
    >
      <div style={{ width: 24, height: 2, backgroundColor: p.accent, marginBottom: 16 }} />
      <h3
        style={{
          fontFamily: "'Noto Serif TC', serif",
          fontSize: 16,
          fontWeight: 700,
          color: p.text,
          lineHeight: 1.4,
          marginBottom: 14,
        }}
      >
        {heading}
      </h3>
      <p
        style={{
          fontFamily: "'Noto Sans TC', sans-serif",
          fontSize: 10,
          color: p.sub,
          lineHeight: 1.8,
        }}
      >
        {body}
      </p>
      <p
        style={{
          position: 'absolute',
          bottom: 18,
          right: 22,
          fontFamily: "'Noto Sans TC', sans-serif",
          fontSize: 8,
          color: p.accent,
          opacity: 0.6,
        }}
      >
        {index + 2} / 4
      </p>
    </div>
  );
}

export default function PreviewView({
  content,
  input,
  onBack,
}: {
  content: GeneratedContent;
  input: WorkshopInput;
  onBack: () => void;
}) {
  const slideRef0 = useRef<HTMLDivElement>(null);
  const slideRef1 = useRef<HTMLDivElement>(null);
  const slideRef2 = useRef<HTMLDivElement>(null);
  const slideRef3 = useRef<HTMLDivElement>(null);
  const slideRefs = [slideRef0, slideRef1, slideRef2, slideRef3];

  async function handleDownloadAll() {
    for (let i = 0; i < slideRefs.length; i++) {
      const el = slideRefs[i].current;
      if (el) await downloadSlide(el, `slide-${i + 1}.png`);
    }
  }

  async function handleSchedule(
    profileId: string,
    scheduledAt: string | null
  ): Promise<{ fallback?: boolean }> {
    const images = await Promise.all(
      slideRefs.map((ref) => captureSlideAsBase64(ref.current!))
    );
    const res = await fetch('/api/buffer/schedule', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        images,
        caption: content.caption,
        hashtags: content.hashtags,
        profileId,
        scheduledAt,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Buffer 排程失敗');
    return { fallback: data.fallback };
  }

  const slides = content.slides ?? [];

  return (
    <div className="min-h-screen py-10 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={onBack}
            className="text-sm text-stone-400 hover:text-stone-600 transition"
          >
            ← 返回
          </button>
          <p className="text-xs font-semibold uppercase tracking-widest text-rose-400">
            Silentnight Studios
          </p>
          <button
            onClick={handleDownloadAll}
            className="text-sm text-stone-500 hover:text-stone-700 border border-stone-200 rounded-lg px-3 py-1.5 transition hover:bg-white"
          >
            下載全部
          </button>
        </div>

        {/* Slides grid */}
        <div className="bg-white rounded-2xl p-5 shadow-sm mb-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-4">
            幻燈片預覽
          </p>
          <div className="grid grid-cols-2 gap-3">
            <div style={{ position: 'relative' }}>
              <div ref={slideRef0}>
                <CoverSlide input={input} />
              </div>
              <button
                onClick={() => slideRef0.current && downloadSlide(slideRef0.current, 'slide-1.png')}
                className="absolute top-2 right-2 text-xs bg-black/40 text-white rounded px-2 py-1 hover:bg-black/60 transition"
              >
                ↓
              </button>
            </div>

            {slides.slice(0, 3).map((slide, i) => (
              <div key={i} style={{ position: 'relative' }}>
                <div ref={slideRefs[i + 1]}>
                  <ContentSlide heading={slide.heading} body={slide.body} index={i} />
                </div>
                <button
                  onClick={() => {
                    const ref = slideRefs[i + 1].current;
                    if (ref) downloadSlide(ref, `slide-${i + 2}.png`);
                  }}
                  className="absolute top-2 right-2 text-xs bg-black/40 text-white rounded px-2 py-1 hover:bg-black/60 transition"
                >
                  ↓
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Caption */}
        <div className="bg-white rounded-2xl p-5 shadow-sm mb-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-3">
            Caption
          </p>
          <p className="text-sm text-stone-700 leading-relaxed whitespace-pre-wrap">
            {content.caption}
          </p>
        </div>

        {/* Hashtags */}
        <div className="bg-white rounded-2xl p-5 shadow-sm mb-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-3">
            Hashtags
          </p>
          <div className="flex flex-wrap gap-2">
            {content.hashtags.map((tag, i) => (
              <span
                key={i}
                className="text-xs bg-rose-50 text-rose-600 rounded-full px-3 py-1"
              >
                {tag.startsWith('#') ? tag : `#${tag}`}
              </span>
            ))}
          </div>
        </div>

        {/* Buffer scheduling */}
        <SchedulePanel onSchedule={handleSchedule} />
      </div>
    </div>
  );
}
