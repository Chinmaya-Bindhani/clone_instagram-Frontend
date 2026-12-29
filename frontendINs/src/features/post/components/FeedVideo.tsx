import { Play, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface FeedVideoProps {
  src: string;
  poster?: string;
}

export function FeedVideo({ src, poster }: FeedVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(true);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
          el.play()
            .then(() => setPaused(false))
            .catch(() => setPaused(true));
        } else {
          el.pause();
          setPaused(true);
        }
      },
      { threshold: [0, 0.5] },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play()
        .then(() => setPaused(false))
        .catch(() => setPaused(true));
    } else {
      el.pause();
      setPaused(true);
    }
  };

  return (
    <div className="relative flex w-full items-center justify-center bg-bg">
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        muted={muted}
        loop
        playsInline
        preload="metadata"
        onClick={togglePlay}
        className="max-h-[34rem] w-full cursor-pointer object-cover"
      />

      {paused ? (
        <button
          type="button"
          aria-label="Play video"
          onClick={togglePlay}
          className="absolute flex h-12 w-12 items-center justify-center rounded-full bg-bg/70 text-fg backdrop-blur-md"
        >
          <Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true" />
        </button>
      ) : null}

      <button
        type="button"
        aria-label={muted ? 'Unmute video' : 'Mute video'}
        onClick={(e) => {
          e.stopPropagation();
          setMuted((m) => !m);
        }}
        className="absolute right-3 bottom-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-bg/75 text-fg backdrop-blur-md"
      >
        {muted ? (
          <VolumeX className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Volume2 className="h-4 w-4" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
