'use client';

import { ImagePlus, Loader2, Music, Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Card, PageHeader, buttonPrimary, buttonSecondary, inputClass } from '@/components/PageHeader';
import { useToast } from '@/components/Toast';
import { Album } from '@/dtos/music/album';
import { Artist } from '@/dtos/music/artist';
import { MusicResponse, MusicTableResponse } from '@/dtos/music/base';
import { Lyrics, LyricsLine, SongType } from '@/dtos/music/lyrics';
import { errorMessage, musicApi } from '@/lib/api';

const emptyForm = { title: '', releaseDate: '', artistName: '', albumId: '', type: String(SongType.Public) };

export default function AddMusicPage() {
  const toast = useToast();
  const [form, setForm] = useState(emptyForm);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [artists, setArtists] = useState<Artist[]>([]);
  const [audio, setAudio] = useState<File | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [lyricsResults, setLyricsResults] = useState<Lyrics[]>([]);
  const [searching, setSearching] = useState(false);
  const [plainLyrics, setPlainLyrics] = useState('');
  const [synced, setSynced] = useState<LyricsLine[]>([]);
  const [currentLine, setCurrentLine] = useState(-1);
  const [submitting, setSubmitting] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    musicApi
      .post<MusicTableResponse<Album>>('admin/albums/search', { page: 1, pageSize: 50, searchParams: { keyword: '' } })
      .then(r => setAlbums(r.data ?? []))
      .catch(console.error);
    loadArtists('');
  }, []);

  useEffect(() => () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
  }, [audioUrl]);

  useEffect(() => {
    if (currentLine >= 0) document.getElementById(`pl-${currentLine}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [currentLine]);

  function loadArtists(keyword: string) {
    musicApi
      .post<MusicTableResponse<Artist>>('admin/artists/search', { page: 1, pageSize: 50, searchParams: { keyword } })
      .then(r => setArtists(r.data ?? []))
      .catch(console.error);
  }

  const searchLyrics = async () => {
    if (!form.title.trim()) return setLyricsResults([]);
    setSearching(true);
    try {
      const res = await musicApi.post<MusicTableResponse<Lyrics>>('admin/lyrics/search', {
        page: 1,
        pageSize: 20,
        searchParams: { query: form.title, album: 'EMOLITE_MUSIC' },
      });
      setLyricsResults(res.data ?? []);
      if (!res.data?.length) toast.error('Không tìm thấy lyrics');
    } catch {
      setLyricsResults([]);
      toast.error('Không tìm thấy lyrics');
    } finally {
      setSearching(false);
    }
  };

  const selectLyrics = async (item: Lyrics) => {
    setLyricsResults([]);
    try {
      const res = await musicApi.get<MusicResponse<Lyrics>>(`admin/lyrics/${item.id}`);
      const data = res.data;
      if (!data) return;
      setForm(f => ({ ...f, title: data.title || f.title, artistName: data.artist || '' }));
      setPlainLyrics(data.lyrics || '');
      setSynced(data.syncedLyrics || []);
      setCurrentLine(-1);
    } catch {
      toast.error('Không tải được lyrics');
    }
  };

  const pickAudio = (f?: File) => {
    if (!f) return;
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudio(f);
    setAudioUrl(URL.createObjectURL(f));
  };

  const pickImage = (f?: File) => {
    if (!f) return;
    setImage(f);
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(f);
  };

  const onTimeUpdate = () => {
    const t = audioRef.current?.currentTime ?? 0;
    let idx = -1;
    for (let i = 0; i < synced.length; i++) {
      if (synced[i].time <= t) idx = i;
      else break;
    }
    if (idx !== currentLine) setCurrentLine(idx);
  };

  const reset = () => {
    setForm(emptyForm);
    setAudio(null);
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(null);
    setImage(null);
    setImagePreview(null);
    setPlainLyrics('');
    setSynced([]);
    setCurrentLine(-1);
    setLyricsResults([]);
  };

  const submit = async () => {
    if (submitting) return;
    if (!form.title || !form.releaseDate || !form.albumId || !audio || !image) return toast.error('Vui lòng nhập đầy đủ thông tin');

    setSubmitting(true);
    const data = new FormData();
    data.append('title', form.title);
    data.append('releaseDate', form.releaseDate);
    data.append('albumId', form.albumId);
    data.append('artistName', form.artistName);
    data.append('fileUrl', audio);
    data.append('imgUrl', image);
    data.append('type', form.type);
    if (plainLyrics || synced.length) data.append('lyrics', JSON.stringify({ lyrics: plainLyrics, syncedLyrics: synced }));

    try {
      await musicApi.post('admin/songs', data);
      toast.success('Tạo bài hát thành công');
      reset();
    } catch (err) {
      toast.error(errorMessage(err, 'Tạo bài hát thất bại'));
    } finally {
      setSubmitting(false);
    }
  };

  const label = 'mb-1 block text-sm font-medium text-gray-700';

  return (
    <div className="p-1">
      <PageHeader
        title="Sáng tác"
        subtitle="Tải lên bài hát mới kèm lyrics"
        actions={
          <>
            <button className={buttonSecondary} onClick={reset} disabled={submitting}>
              Làm mới
            </button>
            <button className={buttonPrimary} onClick={submit} disabled={submitting}>
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Tạo bài hát
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[380px_1fr]">
        <div className="space-y-4">
          <Card title="Thông tin bài hát">
            <div className="space-y-4">
              <label className="block">
                <span className={label}>Tên bài hát</span>
                <div className="flex gap-2">
                  <input
                    className={inputClass}
                    value={form.title}
                    onChange={e => setForm({ ...form, title: e.target.value })}
                    onKeyDown={e => e.key === 'Enter' && searchLyrics()}
                  />
                  <button type="button" className={buttonSecondary} onClick={searchLyrics} disabled={searching} title="Tìm lyrics">
                    {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                  </button>
                </div>
              </label>

              {lyricsResults.length > 0 && (
                <div className="admin-scroll max-h-56 space-y-1 overflow-y-auto rounded-lg border border-gray-100 p-1">
                  {lyricsResults.map(item => (
                    <button key={item.id} onClick={() => selectLyrics(item)} className="w-full rounded-md px-3 py-2 text-left hover:bg-blue-50">
                      <p className="truncate text-sm font-medium text-gray-800">{item.title}</p>
                      <p className="truncate text-xs text-gray-400">{item.artist}</p>
                    </button>
                  ))}
                </div>
              )}

              <label className="block">
                <span className={label}>Nghệ sĩ</span>
                <input
                  className={inputClass}
                  list="artist-options"
                  value={form.artistName}
                  onChange={e => {
                    setForm({ ...form, artistName: e.target.value });
                    loadArtists(e.target.value);
                  }}
                />
                <datalist id="artist-options">
                  {artists.map(a => (
                    <option key={a.id} value={a.name} />
                  ))}
                </datalist>
              </label>

              <label className="block">
                <span className={label}>Album</span>
                <select className={inputClass} value={form.albumId} onChange={e => setForm({ ...form, albumId: e.target.value })}>
                  <option value="">Chọn album</option>
                  {albums.map(a => (
                    <option key={a.id} value={a.id}>
                      {a.title}
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className={label}>Ngày phát hành</span>
                  <input type="date" className={inputClass} value={form.releaseDate} onChange={e => setForm({ ...form, releaseDate: e.target.value })} />
                </label>
                <label className="block">
                  <span className={label}>Loại</span>
                  <select className={inputClass} value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                    <option value={SongType.Public}>Công khai</option>
                    <option value={SongType.Private}>Riêng tư</option>
                  </select>
                </label>
              </div>
            </div>
          </Card>

          <Card title="Tệp">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                {imagePreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={imagePreview} alt="" className="h-20 w-20 rounded-lg object-cover" />
                ) : (
                  <div className="flex h-20 w-20 items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50">
                    <ImagePlus className="h-6 w-6 text-gray-400" />
                  </div>
                )}
                <label className={`${buttonSecondary} cursor-pointer`}>
                  Chọn ảnh bìa
                  <input type="file" accept="image/*" className="hidden" onChange={e => pickImage(e.target.files?.[0])} />
                </label>
              </div>
              <div className="flex items-center gap-3">
                <label className={`${buttonSecondary} cursor-pointer`}>
                  <Music className="h-4 w-4" />
                  Chọn file nhạc
                  <input type="file" accept="audio/*" className="hidden" onChange={e => pickAudio(e.target.files?.[0])} />
                </label>
                {audio && (
                  <span className="flex min-w-0 items-center gap-1 text-sm text-gray-600">
                    <span className="truncate">{audio.name}</span>
                    <button
                      onClick={() => {
                        setAudio(null);
                        if (audioUrl) URL.revokeObjectURL(audioUrl);
                        setAudioUrl(null);
                        setCurrentLine(-1);
                      }}
                      className="text-gray-400 hover:text-red-500"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </span>
                )}
              </div>
              {audioUrl && <audio ref={audioRef} src={audioUrl} controls className="w-full" onTimeUpdate={onTimeUpdate} />}
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <Card title="Lyrics">
            <textarea
              rows={18}
              className={`${inputClass} h-auto py-2 font-mono text-xs`}
              value={plainLyrics}
              onChange={e => setPlainLyrics(e.target.value)}
              placeholder="Lyrics thường (tự điền khi chọn kết quả tìm kiếm)"
            />
          </Card>
          <Card title={`Lyrics đồng bộ (${synced.length} dòng)`}>
            {synced.length === 0 ? (
              <p className="py-16 text-center text-sm text-gray-400">Chọn một kết quả lyrics để có lyrics đồng bộ</p>
            ) : (
              <div className="admin-scroll max-h-[420px] space-y-2 overflow-y-auto py-24 text-center">
                {synced.map((line, i) => {
                  const diff = Math.abs(i - currentLine);
                  return (
                    <p
                      id={`pl-${i}`}
                      key={i}
                      className="cursor-pointer text-base font-semibold transition-all"
                      style={{ opacity: diff === 0 ? 1 : diff === 1 ? 0.6 : 0.25, transform: diff === 0 ? 'scale(1.05)' : undefined }}
                      onClick={() => audioRef.current && (audioRef.current.currentTime = line.time)}
                    >
                      {line.text || '♪'}
                    </p>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
