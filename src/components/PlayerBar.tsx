import {
  HeartIcon,
  LyricsIcon,
  MusicNoteIcon,
  NextIcon,
  PauseIcon,
  PlayIcon,
  PrevIcon,
  RepeatIcon,
  RepeatOneIcon,
  ShuffleIcon,
  VolumeIcon,
  VolumeMuteIcon,
} from "./icons";
import { useState } from "react";
import { usePlayer } from "../context/PlayerContext";
import { formatTime } from "../lib/format";
import LyricsPopup from "./LyricsPopup";

type Props = {
  lyricsOpen: boolean;
  lyricsFull: boolean;
  onToggleLyrics: () => void;
  onCloseLyrics: () => void;
  onExpandLyrics: () => void;
};

export default function PlayerBar({
  lyricsOpen,
  lyricsFull,
  onToggleLyrics,
  onCloseLyrics,
  onExpandLyrics,
}: Props) {
  const {
    current,
    isPlaying,
    progress,
    duration,
    volume,
    shuffle,
    repeat,
    liked,
    togglePlay,
    next,
    prev,
    seek,
    setVolume,
    toggleShuffle,
    cycleRepeat,
    toggleLike,
  } = usePlayer();

  const [volHovered, setVolHovered] = useState(false);
  const [seekHovered, setSeekHovered] = useState(false);

  const pct = duration ? (progress / duration) * 100 : 0;
  const isLiked = current ? liked.includes(current.id) : false;
  const idle = !current;

  return (
    <footer className="relative mx-3 mb-3 grid h-[80px] grid-cols-[1fr_auto_1fr] items-center rounded-2xl border border-[#282828] bg-[#181818] px-4 shadow-[0_8px_28px_rgba(0,0,0,0.6)]">
      <LyricsPopup
        open={lyricsOpen}
        onClose={onCloseLyrics}
        onExpand={onExpandLyrics}
      />
      {/* Left: now playing */}
      <div className="flex min-w-0 items-center gap-3">
        {!current && (
          <>
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded bg-[#282828]">
              <MusicNoteIcon size={22} className="text-[#4d4d4d]" />
            </div>
            <div className="text-[0.875rem] font-medium text-[#6a6a6a]">
              No track selected
            </div>
          </>
        )}
        {current && (
          <>
            <img
              src={current.cover}
              alt={current.title}
              className="h-14 w-14 shrink-0 rounded bg-[#282828] object-cover"
            />
            <div className="min-w-0">
              <div className="truncate text-[0.9375rem] font-medium text-white hover:underline">
                {current.title}
              </div>
              <div className="truncate text-[0.8125rem] text-[#B3B3B3] hover:underline">
                {current.artist}
              </div>
            </div>
            <button
              onClick={() => toggleLike(current.id)}
              className={`ml-2 transition-colors ${
                isLiked ? "text-[#E22134]" : "text-[#B3B3B3] hover:text-white"
              }`}
              aria-label={
                isLiked ? "Remove from Liked Songs" : "Save to Liked Songs"
              }
            >
              <HeartIcon size={16} filled={isLiked} />
            </button>
          </>
        )}
      </div>

      {/* Center: controls + progress */}
      <div className="flex w-[40vw] max-w-[722px] flex-col items-center gap-2">
        <div className="flex items-center gap-5">
          <button
            onClick={toggleShuffle}
            disabled={idle}
            className={`relative transition-colors ${
              idle
                ? "cursor-not-allowed text-[#535353]"
                : shuffle
                  ? "text-[#E22134]"
                  : "text-[#B3B3B3] hover:text-white"
            }`}
            aria-label="Shuffle"
          >
            <ShuffleIcon />
            {!idle && shuffle && (
              <span className="absolute -bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#E22134]" />
            )}
          </button>
          <button
            onClick={prev}
            disabled={idle}
            className={`transition-colors ${
              idle
                ? "cursor-not-allowed text-[#535353]"
                : "text-[#B3B3B3] hover:text-white"
            }`}
            aria-label="Previous"
          >
            <PrevIcon />
          </button>
          <button
            onClick={togglePlay}
            disabled={idle}
            className={`grid h-8 w-8 place-items-center rounded-full transition-transform duration-100 ${
              idle
                ? "cursor-not-allowed bg-[#535353] text-[#191919]"
                : "bg-white text-black hover:scale-105 active:scale-100"
            }`}
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? <PauseIcon size={16} /> : <PlayIcon size={16} />}
          </button>
          <button
            onClick={next}
            disabled={idle}
            className={`transition-colors ${
              idle
                ? "cursor-not-allowed text-[#535353]"
                : "text-[#B3B3B3] hover:text-white"
            }`}
            aria-label="Next"
          >
            <NextIcon />
          </button>
          <button
            onClick={cycleRepeat}
            disabled={idle}
            className={`relative transition-colors ${
              idle
                ? "cursor-not-allowed text-[#535353]"
                : repeat !== "off"
                  ? "text-[#E22134]"
                  : "text-[#B3B3B3] hover:text-white"
            }`}
            aria-label="Repeat"
          >
            {repeat === "one" ? <RepeatOneIcon /> : <RepeatIcon />}
            {!idle && repeat !== "off" && (
              <span className="absolute -bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#E22134]" />
            )}
          </button>
        </div>

        <div className="flex w-full items-center gap-2">
          <span className="w-10 text-right text-[0.75rem] tabular-nums text-[#6a6a6a]">
            {formatTime(progress)}
          </span>
          <input
            type="range"
            min={0}
            max={duration || 100}
            step={0.1}
            value={progress}
            disabled={idle}
            onChange={(e) => seek(Number(e.target.value))}
            onMouseEnter={() => setSeekHovered(true)}
            onMouseLeave={() => setSeekHovered(false)}
            className={`seek-slider h-[5px] flex-1 rounded-full outline-none ${
              idle ? "cursor-not-allowed" : "cursor-pointer"
            }`}
            style={{
              background: idle
                ? "#4d4d4d"
                : `linear-gradient(to right, ${seekHovered ? "#E22134" : "#fff"} ${pct}%, #4d4d4d ${pct}%)`,
            }}
            aria-label="Seek"
          />
          <span className="w-10 text-[0.75rem] tabular-nums text-[#6a6a6a]">
            {formatTime(duration)}
          </span>
        </div>
      </div>

      {/* Right: lyrics + now-playing view + volume */}
      <div className="flex min-w-0 items-center justify-end gap-3">
        <button
          onClick={onToggleLyrics}
          disabled={idle || lyricsFull}
          className={`transition-colors ${
            idle || lyricsFull
              ? "cursor-not-allowed text-[#535353]"
              : lyricsOpen
                ? "text-[#E22134]"
                : "text-[#B3B3B3] hover:text-white"
          }`}
          aria-label="Lyrics"
          aria-expanded={lyricsOpen}
        >
          <LyricsIcon />
        </button>
        <button
          onClick={() => setVolume(volume > 0 ? 0 : 0.65)}
          disabled={idle}
          className={`transition-colors ${
            idle
              ? "cursor-not-allowed text-[#535353]"
              : "text-[#B3B3B3] hover:text-white"
          }`}
          aria-label={volume > 0 ? "Mute" : "Unmute"}
        >
          {volume > 0 ? <VolumeIcon /> : <VolumeMuteIcon />}
        </button>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={volume}
          disabled={idle}
          onChange={(e) => setVolume(Number(e.target.value))}
          onMouseEnter={() => setVolHovered(true)}
          onMouseLeave={() => setVolHovered(false)}
          className={`volume-slider h-[5px] w-[160px] appearance-none rounded-full outline-none ${
            idle ? "cursor-not-allowed" : "cursor-pointer"
          }`}
          style={{
            ["--vol-pct" as string]: `${volume * 100}%`,
            background: idle
              ? "#4d4d4d"
              : `linear-gradient(to right, ${volHovered ? "#E22134" : "#fff"} ${volume * 100}%, #4d4d4d ${volume * 100}%)`,
            transition: "background 0.15s ease",
          }}
          aria-label="Volume"
        />
      </div>
    </footer>
  );
}
