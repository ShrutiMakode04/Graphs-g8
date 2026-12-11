// src/contexts/AudioContext.jsx
// Global audio manager — handles narration + feedback sounds.
// All audio is served from pre-generated /audio/*.mp3 files.

import { createContext, useContext, useRef, useState, useCallback, useEffect } from 'react';

const AudioCtx = createContext(null);

export function AudioProvider({ children }) {
  const [isMuted, setIsMuted]       = useState(false);
  const audioRef                    = useRef(null);   // current narration Audio object
  const currentClipRef              = useRef(null);   // filename of current clip (no extension)
  const isMutedRef                  = useRef(false);  // sync ref (avoids stale closures)

  // Keep ref in sync with state
  useEffect(() => { isMutedRef.current = isMuted; }, [isMuted]);

  // ── Play narration ──────────────────────────────────────────────────────────
  const playNarration = useCallback((clipName) => {
    // Stop whatever is playing
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    currentClipRef.current = clipName;

    if (isMutedRef.current) return; // muted — don't start

    const audio = new Audio(`/audio/${clipName}.mp3`);
    audio.volume = 1;
    audioRef.current = audio;
    audio.play().catch(() => {}); // silently ignore autoplay block
  }, []);

  // ── Stop narration ──────────────────────────────────────────────────────────
  const stopNarration = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    currentClipRef.current = null;
  }, []);

  // ── Play short feedback sound (correct / incorrect) ─────────────────────────
  const playFeedback = useCallback((type) => {
    if (isMutedRef.current) return;
    // Stop narration briefly, play feedback, then don't restart narration
    if (audioRef.current) {
      audioRef.current.pause();
    }
    const clip = type === 'correct' ? 'very_good' : 'incorrect';
    const fb = new Audio(`/audio/${clip}.mp3`);
    fb.volume = 1;
    fb.play().catch(() => {});
    // After feedback finishes, resume narration if still set
    fb.onended = () => {
      if (!isMutedRef.current && audioRef.current) {
        audioRef.current.play().catch(() => {});
      }
    };
  }, []);

  // ── Toggle mute ─────────────────────────────────────────────────────────────
  const toggleMute = useCallback(() => {
    setIsMuted(prev => {
      const newMuted = !prev;
      isMutedRef.current = newMuted;

      if (newMuted) {
        // Pause current narration
        if (audioRef.current) {
          audioRef.current.pause();
        }
      } else {
        // Unmute — restart the current clip from beginning
        if (currentClipRef.current) {
          if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current = null;
          }
          const audio = new Audio(`/audio/${currentClipRef.current}.mp3`);
          audio.volume = 1;
          audioRef.current = audio;
          audio.play().catch(() => {});
        }
      }
      return newMuted;
    });
  }, []);

  return (
    <AudioCtx.Provider value={{ isMuted, toggleMute, playNarration, stopNarration, playFeedback }}>
      {children}
    </AudioCtx.Provider>
  );
}

export function useAudioSystem() {
  const ctx = useContext(AudioCtx);
  if (!ctx) throw new Error('useAudioSystem must be used inside AudioProvider');
  return ctx;
}
