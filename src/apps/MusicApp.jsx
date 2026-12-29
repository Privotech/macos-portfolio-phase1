import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  FaPlay,
  FaPause,
  FaStepForward,
  FaStepBackward,
  FaVolumeUp,
  FaVolumeMute,
  FaHeart,
  FaRegHeart,
  FaRandom,
  FaRedo,
  FaSearch,
} from 'react-icons/fa';
import { ALBUM_ART, WALLPAPERS } from '../data/wallpapers';
import { useSettingsStore } from '../store/settingsStore';
import { useOSStore } from '../store/osStore';

const LIKED_KEY = 'privotech_music_liked_v1';

const PLAYLIST = [
  {
    id: 'midnight',
    title: 'Midnight Compiler',
    artist: 'Chillhop Essentials',
    album: 'Late Night Build',
    duration: 180,
    durationLabel: '3:00',
    cover: ALBUM_ART.lofiDesk,
    chord: [220, 261.63, 329.63, 392.0],
    melody: [440, 523.25, 493.88, 392.0, 329.63, 392.0],
  },
  {
    id: 'coastal',
    title: 'Coastal Highway Dusk',
    artist: 'Studio Analog',
    album: 'Pacific Horizons',
    duration: 215,
    durationLabel: '3:35',
    cover: ALBUM_ART.synthHorizon,
    chord: [196.0, 246.94, 293.66, 369.99],
    melody: [392.0, 493.88, 587.33, 493.88, 369.99, 293.66],
  },
  {
    id: 'nordic',
    title: 'Nordic Silence',
    artist: 'Fjord Audio',
    album: 'Glass & Air',
    duration: 198,
    durationLabel: '3:18',
    cover: WALLPAPERS[3].src,
    chord: [174.61, 220.0, 261.63, 329.63],
    melody: [349.23, 440.0, 523.25, 440.0, 329.63, 261.63],
  },
  {
    id: 'desert',
    title: 'Mojave Tape Loop',
    artist: 'Mesa Waves',
    album: 'Warm Horizons',
    duration: 164,
    durationLabel: '2:44',
    cover: WALLPAPERS[2].src,
    chord: [164.81, 207.65, 246.94, 329.63],
    melody: [329.63, 415.3, 493.88, 415.3, 329.63, 246.94],
  },
];

const formatSec = (s) => {
  const m = Math.floor(s / 60);
  const rem = Math.floor(s % 60);
  return `${m}:${String(rem).padStart(2, '0')}`;
};

function loadLiked() {
  try {
    const raw = window.localStorage.getItem(LIKED_KEY);
    return raw ? JSON.parse(raw) : ['midnight'];
  } catch {
    return ['midnight'];
  }
}

const MusicApp = () => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [search, setSearch] = useState('');
  const [onlyLiked, setOnlyLiked] = useState(false);
  const [likedIds, setLikedIds] = useState(loadLiked);

  const volume = useSettingsStore((s) => s.volume);
  const setVolume = useSettingsStore((s) => s.setVolume);
  const isMuted = useSettingsStore((s) => s.isMuted);
  const setIsMuted = useSettingsStore((s) => s.setIsMuted);

  const musicCommandSeq = useOSStore((s) => s.musicState.commandSeq);
  const pendingAction = useOSStore((s) => s.musicState.pendingAction);
  const updateMusicState = useOSStore((s) => s.updateMusicState);

  const audioCtxRef = useRef(null);
  const gainRef = useRef(null);
  const oscsRef = useRef([]);
  const seqTimerRef = useRef(null);
  const lastSeqRef = useRef(musicCommandSeq);

  const current = PLAYLIST[activeIdx] || PLAYLIST[0];

  useEffect(() => {
    try {
      window.localStorage.setItem(LIKED_KEY, JSON.stringify(likedIds));
    } catch {
      // ignore quota errors
    }
  }, [likedIds]);

  const stopSynth = () => {
    if (seqTimerRef.current) {
      clearInterval(seqTimerRef.current);
      seqTimerRef.current = null;
    }
    oscsRef.current.forEach((o) => {
      try {
        o.stop();
        o.disconnect();
      } catch {
        // ignore stopped oscillators
      }
    });
    oscsRef.current = [];
  };

  const startSynth = (track) => {
    try {
      stopSynth();
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      const master = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 640;
      master.gain.value = (isMuted ? 0 : volume / 100) * 0.045;
      filter.connect(master);
      master.connect(ctx.destination);
      gainRef.current = master;

      oscsRef.current = track.chord.map((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.value = freq;
        osc.detune.value = (idx - 1.5) * 4;
        osc.connect(filter);
        osc.start();
        return osc;
      });

      // Gentle melodic arpeggio notes over the chord pad
      let step = 0;
      seqTimerRef.current = setInterval(() => {
        try {
          if (!audioCtxRef.current || !gainRef.current) return;
          const noteOsc = ctx.createOscillator();
          const env = ctx.createGain();
          noteOsc.type = 'sine';
          noteOsc.frequency.value = track.melody[step % track.melody.length];
          env.gain.setValueAtTime(0.0001, ctx.currentTime);
          env.gain.linearRampToValueAtTime(0.45, ctx.currentTime + 0.08);
          env.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.1);
          noteOsc.connect(env);
          env.connect(master);
          noteOsc.start();
          noteOsc.stop(ctx.currentTime + 1.2);
          step += 1;
        } catch {
          // ignore
        }
      }, 1350);
    } catch {
      // gracefully ignore audio restriction errors
    }
  };

  const goNext = () => {
    if (repeat) {
      setElapsed(0);
      return;
    }
    if (shuffle) {
      const next = Math.floor(Math.random() * PLAYLIST.length);
      setActiveIdx(next);
    } else {
      setActiveIdx((i) => (i + 1) % PLAYLIST.length);
    }
    setElapsed(0);
    setIsPlaying(true);
  };

  const goPrev = () => {
    setActiveIdx((i) => (i - 1 + PLAYLIST.length) % PLAYLIST.length);
    setElapsed(0);
    setIsPlaying(true);
  };

  useEffect(() => {
    if (gainRef.current) {
      gainRef.current.gain.value = (isMuted ? 0 : volume / 100) * 0.045;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isPlaying) startSynth(current);
    else stopSynth();
    updateMusicState({
      isPlaying,
      trackIndex: activeIdx,
      title: current.title,
      artist: current.artist,
    });
    return () => stopSynth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, activeIdx]);

  useEffect(() => {
    if (!isPlaying) return;
    const t = setInterval(() => {
      setElapsed((prev) => {
        if (prev + 1 >= current.duration) {
          goNext();
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, current.duration, shuffle, repeat]);

  useEffect(() => {
    if (musicCommandSeq === lastSeqRef.current) return;
    lastSeqRef.current = musicCommandSeq;
    if (pendingAction === 'toggle') setIsPlaying((p) => !p);
    if (pendingAction === 'next') goNext();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [musicCommandSeq, pendingAction]);

  const toggleLike = (id, e) => {
    e?.stopPropagation();
    setLikedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const filteredPlaylist = useMemo(() => {
    const q = search.trim().toLowerCase();
    return PLAYLIST.map((s, idx) => ({ ...s, idx })).filter((s) => {
      if (onlyLiked && !likedIds.includes(s.id)) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.artist.toLowerCase().includes(q) ||
        s.album.toLowerCase().includes(q)
      );
    });
  }, [search, onlyLiked, likedIds]);

  const progressPct = (elapsed / current.duration) * 100;

  return (
    <div className="w-full h-full flex flex-col bg-[#161618] text-white">
      {/* Transport Bar */}
      <div className="h-16 bg-white/[0.04] border-b border-white/10 flex items-center justify-between px-4 gap-3 shrink-0">
        <div className="flex items-center gap-2.5 text-white/85">
          <button
            type="button"
            onClick={() => setShuffle((v) => !v)}
            title="Shuffle"
            className={`text-xs ${shuffle ? 'text-[#fa243c]' : 'opacity-55 hover:opacity-100'}`}
          >
            <FaRandom />
          </button>
          <button type="button" onClick={goPrev} aria-label="Previous" className="hover:text-white">
            <FaStepBackward />
          </button>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="w-8 h-8 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition-transform"
          >
            {isPlaying ? <FaPause className="text-xs" /> : <FaPlay className="text-xs ml-0.5" />}
          </button>
          <button type="button" onClick={goNext} aria-label="Next" className="hover:text-white">
            <FaStepForward />
          </button>
          <button
            type="button"
            onClick={() => setRepeat((v) => !v)}
            title="Repeat"
            className={`text-xs ${repeat ? 'text-[#fa243c]' : 'opacity-55 hover:opacity-100'}`}
          >
            <FaRedo />
          </button>
        </div>

        <div className="flex-1 max-w-md bg-white/[0.06] border border-white/10 rounded-lg px-3 py-1.5 flex items-center gap-3">
          <img
            src={current.cover}
            alt={current.title}
            referrerPolicy="no-referrer"
            className="w-9 h-9 rounded object-cover shrink-0"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-semibold truncate">{current.title}</span>
              <span className="text-[10px] opacity-55 tabular-nums shrink-0">
                {formatSec(elapsed)} / {current.durationLabel}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max={current.duration}
              value={elapsed}
              onChange={(e) => setElapsed(Number(e.target.value))}
              className="w-full h-1 accent-[#fa243c] cursor-pointer mt-1"
            />
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-2 w-28">
          <button type="button" onClick={() => setIsMuted(!isMuted)} className="opacity-70 hover:opacity-100">
            {isMuted || volume === 0 ? <FaVolumeMute /> : <FaVolumeUp />}
          </button>
          <input
            type="range"
            min="0"
            max="100"
            value={isMuted ? 0 : volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="w-full h-1 accent-white cursor-pointer"
          />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        <div className="p-6 md:w-64 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-white/10 shrink-0">
          <img
            src={current.cover}
            alt={current.album}
            referrerPolicy="no-referrer"
            className="w-40 h-40 rounded-2xl object-cover shadow-2xl mb-4"
          />
          <h2 className="text-base font-bold text-center">{current.title}</h2>
          <p className="text-[12px] opacity-60 text-center mt-0.5">
            {current.artist} · {current.album}
          </p>
          <div className="mt-4 w-full h-1 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full bg-[#fa243c]" style={{ width: `${progressPct}%` }} />
          </div>
        </div>

        <div className="flex-1 p-5 overflow-y-auto scrollbar-macos">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h1 className="text-xl font-bold">Ambient Focus Studio</h1>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setOnlyLiked((v) => !v)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1.5 transition-colors ${
                  onlyLiked ? 'bg-[#fa243c] text-white' : 'bg-white/10 hover:bg-white/15'
                }`}
              >
                <FaHeart className="text-[10px]" /> Favorites ({likedIds.length})
              </button>
              <div className="flex items-center gap-1.5 bg-white/10 rounded-lg px-2.5 py-1">
                <FaSearch className="text-[10px] opacity-55" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter"
                  className="bg-transparent outline-none text-[12px] w-24"
                />
              </div>
            </div>
          </div>

          <div className="divide-y divide-white/5">
            {filteredPlaylist.map((song) => {
              const active = song.idx === activeIdx;
              const liked = likedIds.includes(song.id);
              return (
                <button
                  key={song.id}
                  type="button"
                  onClick={() => {
                    setActiveIdx(song.idx);
                    setElapsed(0);
                    setIsPlaying(true);
                  }}
                  className={`w-full flex items-center gap-3.5 py-2.5 px-3 rounded-lg text-left transition-colors ${
                    active ? 'bg-white/10' : 'hover:bg-white/[0.05]'
                  }`}
                >
                  <span className="w-5 text-center text-xs tabular-nums opacity-50">
                    {active && isPlaying ? (
                      <span className="inline-flex items-end gap-0.5 h-3">
                        <span className="w-0.5 h-3 bg-[#fa243c] origin-bottom" style={{ animation: 'eqBar 0.7s infinite' }} />
                        <span className="w-0.5 h-2 bg-[#fa243c] origin-bottom" style={{ animation: 'eqBar 0.55s infinite 0.1s' }} />
                        <span className="w-0.5 h-3 bg-[#fa243c] origin-bottom" style={{ animation: 'eqBar 0.8s infinite 0.2s' }} />
                      </span>
                    ) : (
                      song.idx + 1
                    )}
                  </span>
                  <img
                    src={song.cover}
                    alt={song.title}
                    referrerPolicy="no-referrer"
                    className="w-9 h-9 rounded object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className={`text-[13px] font-medium truncate ${active ? 'text-[#ff5d78]' : ''}`}>
                      {song.title}
                    </div>
                    <div className="text-[11px] opacity-55 truncate">{song.artist}</div>
                  </div>
                  <span
                    role="button"
                    tabIndex={0}
                    onClick={(e) => toggleLike(song.id, e)}
                    className="p-1 text-xs opacity-70 hover:opacity-100"
                  >
                    {liked ? <FaHeart className="text-[#fa243c]" /> : <FaRegHeart />}
                  </span>
                  <span className="text-xs opacity-50 tabular-nums">{song.durationLabel}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MusicApp;
