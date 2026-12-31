/**
 * Audio Utilities for Remotion
 * Load audio, get duration, generate WebVTT timing for word-level sync
 */

import { getAudioDurationInSeconds } from "@remotion/media-utils";

export interface WordTiming {
  word: string;
  start: number;  // seconds
  end: number;    // seconds
  index: number;
}

export interface SubtitleCue {
  index: number;
  startTime: string;  // HH:MM:SS.mmm
  endTime: string;
  text: string;
  words: WordTiming[];
}

/**
 * Get audio duration (async, works in Node/Remotion context)
 */
export async function getAudioDuration(audioPath: string): Promise<number> {
  try {
    return await getAudioDurationInSeconds(audioPath);
  } catch (error) {
    console.warn("Could not get audio duration:", error);
    return 0;
  }
}

/**
 * Format seconds to WebVTT timestamp (HH:MM:SS.mmm)
 */
export function formatVTTTime(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 1000);
  return `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}.${ms.toString().padStart(3, "0")}`;
}

/**
 * Parse WebVTT content to extract word timings
 */
export function parseWebVTT(vttContent: string): SubtitleCue[] {
  const cues: SubtitleCue[] = [];
  const lines = vttContent.split("\n");
  let i = 0;
  
  while (i < lines.length) {
    const line = lines[i].trim();
    if (line.includes("-->")) {
      const [startStr, endStr] = line.split("-->").map(s => s.trim());
      const text = lines[i + 1]?.trim() || "";
      
      cues.push({
        index: cues.length + 1,
        startTime: startStr,
        endTime: endStr,
        text,
        words: parseWordsWithTiming(text, startStr, endStr),
      });
      i += 2;
    } else {
      i++;
    }
  }
  
  return cues;
}

/**
 * Estimate word timings within a subtitle cue (proportional distribution)
 * For precise sync, use Whisper/gentle forced alignment on VPS
 */
function parseWordsWithTiming(text: string, startStr: string, endStr: string): WordTiming[] {
  const words = text.split(/\s+/).filter(w => w.length > 0);
  const start = parseVTTTime(startStr);
  const end = parseVTTTime(endStr);
  const duration = end - start;
  const wordDuration = duration / words.length;
  
  return words.map((word, index) => ({
    word: word.replace(/[.,!?;:]/g, ""), // Clean punctuation
    start: start + index * wordDuration,
    end: start + (index + 1) * wordDuration,
    index,
  }));
}

/**
 * Parse VTT timestamp to seconds
 */
export function parseVTTTime(timeStr: string): number {
  const [time, ms] = timeStr.split(".");
  const [hrs, mins, secs] = time.split(":").map(Number);
  return hrs * 3600 + mins * 60 + secs + (parseInt(ms || "0") / 1000);
}

/**
 * Generate WebVTT from word timings (for manual creation or editing)
 */
export function generateWebVTT(cues: SubtitleCue[]): string {
  let vtt = "WEBVTT\n\n";
  
  for (const cue of cues) {
    vtt += `${cue.index}\n`;
    vtt += `${cue.startTime} --> ${cue.endTime}\n`;
    vtt += `${cue.text}\n\n`;
  }
  
  return vtt;
}

/**
 * Get current word index for a given time (for kinetic typography)
 */
export function getCurrentWordIndex(cues: SubtitleCue[], currentTime: number): { cueIndex: number; wordIndex: number } | null {
  for (let i = 0; i < cues.length; i++) {
    const cue = cues[i];
    const cueStart = parseVTTTime(cue.startTime);
    const cueEnd = parseVTTTime(cue.endTime);
    
    if (currentTime >= cueStart && currentTime <= cueEnd) {
      for (let j = 0; j < cue.words.length; j++) {
        const word = cue.words[j];
        if (currentTime >= word.start && currentTime <= word.end) {
          return { cueIndex: i, wordIndex: j };
        }
      }
      // If between words, return last word
      if (currentTime > cueStart) {
        return { cueIndex: i, wordIndex: Math.max(0, cue.words.length - 1) };
      }
    }
  }
  return null;
}

/**
 * Hook for Remotion: get current subtitle word based on frame
 * Usage in component: const { currentWord, progress } = useSubtitleSync(audioRef, cues);
 */
export function getSubtitleState(
  currentTime: number,
  cues: SubtitleCue[]
): { currentCue: SubtitleCue | null; currentWord: WordTiming | null; wordProgress: number } {
  const match = getCurrentWordIndex(cues, currentTime);
  
  if (!match) {
    return { currentCue: null, currentWord: null, wordProgress: 0 };
  }
  
  const { cueIndex, wordIndex } = match;
  const cue = cues[cueIndex];
  const word = cue.words[wordIndex];
  const wordProgress = (currentTime - word.start) / (word.end - word.start);
  
  return {
    currentCue: cue,
    currentWord: word,
    wordProgress: Math.max(0, Math.min(1, wordProgress)),
  };
}