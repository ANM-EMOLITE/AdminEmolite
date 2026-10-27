'use client';

import { Loader2, Music, RotateCcw, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Card, PageHeader, buttonPrimary, buttonSecondary, inputClass } from '@/components/PageHeader';
import { useToast } from '@/components/Toast';
import { MusicResponse } from '@/dtos/music/base';
import { PublishLyricsRequest } from '@/dtos/music/lyrics';
import { errorMessage, musicApi } from '@/lib/api';

interface Line {
  text: string;
  time: string;
}

const formatStamp = (s: number) =>
  `[${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}.${String(Math.floor((s % 1) * 100)).padStart(2, '0')}]`;

function parseStamp(stamp: string) {
  const [m, rest] = stamp.replace('[', '').replace(']', '').split(':');
  const [sec, ms] = rest.split('.');
  return Number(m) * 60 + Number(sec) + Number(ms) / 100;
}

const emptyForm: PublishLyricsRequest = { trackName: '', artistName: '', albumName: 'EMOLITE_MUSIC', duration: 0, plainLyrics: '', syncedLyrics: '' };

export default function PublishLyricsPage() {
  const toast = useToast();
  const [form, setForm] = useState<PublishLyricsRequest>(emptyForm);
  const [tab, setTab] = useState<'plain' | 'synced'>('plain');
  const [audioUrl, setAudioUrl] = useState('');
  const [lines, setLines] = useState<Line[]>([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const build = (list: Line[]) =>
    list
      .filter(l => l.time)
      .map(l => `${l.time} ${l.text}`)
      .join('\n');

  const syncCurrent = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (index >= lines.length) return toast.success('Đã sync toàn bộ lyrics');

    const next = lines.map((l, i) => (i === index ? { ...l, time: formatStamp(audio.currentTime) } : l));
    setLines(next);
    setForm(f => ({ ...f, syncedLyrics: build(next) }));
    setIndex(index + 1);
    setTimeout(() => document.getElementById(`ly-${index + 1}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
  }, [index, lines, toast]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        const a = audioRef.current;
        if (a) a.paused ? a.play() : a.pause();
      }
      if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        syncCurrent();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [syncCurrent]);

  const initSync = () => {
    const next = form.plainLyrics
      .split('\n')
      .map(x => x.trim())
      .filter(Boolean)
      .map(text => ({ text, time: '' }));
    setLines(next);
    setIndex(0);
    setForm(f => ({ ...f, syncedLyrics: '' }));
    setTab('synced');
    toast.success('Đã khởi tạo lyrics');
  };

  const jumpTo = (i: number) => {
    setIndex(i);
    const line = lines[i];
    if (line?.time && audioRef.current) audioRef.current.currentTime = parseStamp(line.time);
  };

  const removeStamp = (i: number) => {
    const next = lines.map((l, idx) => (idx === i ? { ...l, time: '' } : l));
    setLines(next);
    setIndex(i);
    setForm(f => ({ ...f, syncedLyrics: build(next) }));
  };

  const publish = async () => {
    if (loading) return;
    if (!form.trackName.trim()) return toast.error('Vui lòng nhập tên bài hát');
    if (!form.artistName.trim()) return toast.error('Vui lòng nhập tên nghệ sĩ');
    if (!form.plainLyrics.trim()) return toast.error('Vui lòng nhập lyrics');
    if (!form.syncedLyrics.trim()) return toast.error('Vui lòng sync lyrics trước');

    setLoading(true);
    try {
      const res = await musicApi.post<MusicResponse<boolean>>('admin/lyrics/publish', form);
      toast.success(res.message || 'Publish lyrics thành công');
    } catch (err) {
      toast.error(errorMessage(err, 'Publish lyrics thất bại'));
    } finally {
      setLoading(false);
    }
  };

  const label = 'mb-1 block text-sm font-medium text-gray-700';
  const tabClass = (active: boolean) => `rounded-lg px-3 py-1.5 text-sm font-medium ${active ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'}`;

  return (
    <div className="p-1">
      <PageHeader
        title="Publish Lyrics"
        subtitle="Sync lyrics với file nhạc (Space: phát/dừng · R: gắn thời gian cho dòng hiện tại) rồi publish lên LRCLIB"
        actions={
          <button className={buttonPrimary} onClick={publish} disabled={loading}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Publish
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[360px_1fr]">
        <Card title="Thông tin">
          <div className="space-y-4">
            <label className="block">
              <span className={label}>Tên bài hát</span>
              <input className={inputClass} value={form.trackName} onChange={e => setForm({ ...form, trackName: e.target.value })} />
            </label>
            <label className="block">
              <span className={label}>Nghệ sĩ</span>
              <input className={inputClass} value={form.artistName} onChange={e => setForm({ ...form, artistName: e.target.value })} />
            </label>
            <label className="block">
              <span className={label}>Album</span>
              <input className={inputClass} value={form.albumName} onChange={e => setForm({ ...form, albumName: e.target.value })} />
            </label>
            <label className="block">
              <span className={label}>Thời lượng (giây)</span>
              <input type="number" className={inputClass} value={form.duration} onChange={e => setForm({ ...form, duration: Number(e.target.value) })} />
            </label>
            <label className={`${buttonSecondary} w-full cursor-pointer`}>
              <Music className="h-4 w-4" />
              Chọn file nhạc
              <input
                type="file"
                accept="audio/*"
                className="hidden"
                onChange={e => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  if (audioUrl) URL.revokeObjectURL(audioUrl);
                  setAudioUrl(URL.createObjectURL(f));
                }}
              />
            </label>
            {audioUrl && (
              <audio
                ref={audioRef}
                src={audioUrl}
                controls
                className="w-full"
                onLoadedMetadata={() => setForm(f => ({ ...f, duration: Math.floor(audioRef.current?.duration || 0) }))}
              />
            )}
          </div>
        </Card>

        <Card
          actions={
            <div className="flex gap-2">
              <button className={tabClass(tab === 'plain')} onClick={() => setTab('plain')}>
                Lyrics thường
              </button>
              <button className={tabClass(tab === 'synced')} onClick={() => setTab('synced')}>
                Sync lyrics
              </button>
            </div>
          }
        >
          {tab === 'plain' ? (
            <div className="space-y-3">
              <textarea
                rows={18}
                className={`${inputClass} h-auto py-2 font-mono text-xs`}
                value={form.plainLyrics}
                onChange={e => setForm({ ...form, plainLyrics: e.target.value })}
                placeholder="Mỗi dòng một câu lyrics"
              />
              <button className={buttonPrimary} onClick={initSync} disabled={!form.plainLyrics.trim()}>
                Khởi tạo sync
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex gap-2">
                <button className={buttonPrimary} onClick={syncCurrent} disabled={!audioUrl || lines.length === 0}>
                  Gắn thời gian (R)
                </button>
                <button
                  className={buttonSecondary}
                  onClick={() => {
                    setLines([]);
                    setIndex(0);
                    setForm(f => ({ ...f, syncedLyrics: '' }));
                  }}
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset
                </button>
              </div>
              {lines.length === 0 ? (
                <p className="py-16 text-center text-sm text-gray-400">Nhập lyrics thường rồi bấm &quot;Khởi tạo sync&quot;</p>
              ) : (
                <div className="admin-scroll max-h-[440px] space-y-1 overflow-y-auto">
                  {lines.map((line, i) => (
                    <div
                      id={`ly-${i}`}
                      key={i}
                      onClick={() => jumpTo(i)}
                      className={`flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-sm ${
                        i === index ? 'bg-blue-50 ring-1 ring-blue-200' : 'hover:bg-gray-50'
                      }`}
                    >
                      <span className={`w-20 shrink-0 font-mono text-xs ${line.time ? 'text-blue-600' : 'text-gray-300'}`}>{line.time || '[--:--.--]'}</span>
                      <span className="flex-1 truncate text-gray-800">{line.text}</span>
                      {line.time && (
                        <button
                          onClick={e => {
                            e.stopPropagation();
                            removeStamp(i);
                          }}
                          className="text-gray-300 hover:text-red-500"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
