import {
  ArrowLeft,
  Captions,
  Crown,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { useMovies } from '../context/MovieContext.jsx';
import ReviewsPanel from '../components/ReviewsPanel.jsx';
import SubscriptionPanel from '../components/SubscriptionPanel.jsx';
import WatchPartyPanel from '../components/WatchPartyPanel.jsx';
import { saveWatchProgress } from '../services/advancedApi.js';

export default function Watch() {
  const { movieId } = useParams();
  const { getMovieById, getResumeTime, hasPremium, updateProgress } = useMovies();
  const movie = getMovieById(movieId);
  const videoRef = useRef(null);
  const resumedRef = useRef(false);
  const lastSavedProgressRef = useRef(-1);
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(movie?.progress || 0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [captions, setCaptions] = useState('en');
  const locked = movie?.premium && !hasPremium;

  useEffect(() => {
    const video = videoRef.current;
    if (!video || locked) return;

    if (playing) {
      video.play().catch(() => setPlaying(false));
    } else {
      video.pause();
    }
  }, [playing, locked]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !movie || locked || resumedRef.current) return;

    const resumeTime = getResumeTime(movie.id);
    if (resumeTime > 0 && Number.isFinite(resumeTime)) {
      video.currentTime = resumeTime;
      setCurrentTime(resumeTime);
    }
    resumedRef.current = true;
  }, [getResumeTime, locked, movie]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = muted;
    video.volume = volume;
  }, [muted, volume]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video?.textTracks) return;

    Array.from(video.textTracks).forEach((track) => {
      track.mode = track.language === captions ? 'showing' : 'disabled';
    });
  }, [captions]);

  if (!movie) return <Navigate to="/" replace />;

  const onTimeUpdate = () => {
    const video = videoRef.current;
    if (!video?.duration) return;
    const nextProgress = Math.round((video.currentTime / video.duration) * 100);
    setCurrentTime(video.currentTime);
    setProgress(nextProgress);
    if (nextProgress % 5 === 0 && lastSavedProgressRef.current !== nextProgress) {
      lastSavedProgressRef.current = nextProgress;
      updateProgress(movie.id, nextProgress, video.currentTime);
      saveWatchProgress({
        movieId: movie.id,
        progress: nextProgress,
        currentTime: video.currentTime,
      });
    }
  };

  const seekToProgress = (value) => {
    const video = videoRef.current;
    if (!video?.duration) return;
    const nextTime = (Number(value) / 100) * video.duration;
    video.currentTime = nextTime;
    setProgress(Number(value));
  };

  const formatTime = (seconds) => {
    if (!Number.isFinite(seconds)) return '0:00';
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60)
      .toString()
      .padStart(2, '0');
    return `${minutes}:${remainingSeconds}`;
  };

  return (
    <main className="min-h-screen bg-black">
      <section className="relative min-h-screen">
        {!locked ? (
          <video
            ref={videoRef}
            src={movie.videoUrl}
            className="h-screen w-screen object-contain"
            autoPlay
            controls={false}
            playsInline
            onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
            onTimeUpdate={onTimeUpdate}
          >
            <track label="English" kind="subtitles" srcLang="en" src="/subtitles/en.vtt" default />
            <track label="Hindi" kind="subtitles" srcLang="hi" src="/subtitles/hi.vtt" />
          </video>
        ) : (
          <div className="grid min-h-screen place-items-center bg-black px-4">
            <div className="max-w-xl text-center">
              <Crown size={54} className="mx-auto mb-5 text-amber-300" />
              <h1 className="text-4xl font-black">Premium Title Locked</h1>
              <p className="mt-3 text-white/60">Upgrade to Premium to watch {movie.title} in 4K with watch party.</p>
              <div className="mt-6 text-left">
                <SubscriptionPanel compact />
              </div>
            </div>
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/75 via-transparent to-black/80" />

        <div className="absolute inset-x-0 top-0 flex items-center gap-4 p-4 sm:p-6">
          <Link
            to="/"
            className="grid h-11 w-11 place-items-center rounded-full bg-black/55 text-white hover:bg-black/85"
            aria-label="Back to browse"
          >
            <ArrowLeft size={22} />
          </Link>
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-white/50">Now Playing</p>
            <h1 className="text-lg font-extrabold sm:text-2xl">{movie.title}</h1>
          </div>
        </div>

        {!locked && (
          <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
            <input
              type="range"
              min="0"
              max="100"
              value={progress}
              onChange={(event) => seekToProgress(event.target.value)}
              className="mb-4 h-1.5 w-full accent-brand"
            />
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => setPlaying((current) => !current)}
                className="grid h-12 w-12 place-items-center rounded-full bg-white text-black hover:bg-white/80"
                aria-label={playing ? 'Pause' : 'Play'}
              >
                {playing ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}
              </button>
              <button
                onClick={() => {
                  const video = videoRef.current;
                  if (video) video.currentTime = Math.max(video.currentTime - 10, 0);
                }}
                className="grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/18"
                aria-label="Back 10 seconds"
              >
                <RotateCcw size={19} />
              </button>
              <button
                onClick={() => setMuted((current) => !current)}
                className="grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/18"
                aria-label="Mute"
              >
                {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={volume}
                onChange={(event) => setVolume(Number(event.target.value))}
                className="w-24 accent-white"
              />
              <select
                value={captions}
                onChange={(event) => setCaptions(event.target.value)}
                className="h-10 rounded bg-white/10 px-3 text-sm outline-none"
              >
                <option value="en">English</option>
                <option value="hi">Hindi</option>
                <option value="off">Off</option>
              </select>
              <span className="text-sm text-white/65">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
              <button
                onClick={() => videoRef.current?.requestFullscreen?.()}
                className="ml-auto grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/18"
                aria-label="Fullscreen"
              >
                <Maximize2 size={20} />
              </button>
              <Captions size={20} className="text-white/55" />
            </div>
          </div>
        )}
      </section>

      {!locked && (
        <section className="mx-auto grid max-w-[1500px] gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_390px] lg:px-8">
          <ReviewsPanel movie={movie} />
          <WatchPartyPanel movie={movie} videoRef={videoRef} />
        </section>
      )}
    </main>
  );
}
