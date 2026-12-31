"use client";

import React from "react";
import { interpolate, spring } from "remotion";
import { VisualElement, VisualAnimation, Scene } from "@/types/storyboard";
import { springPresets, createSpringValue, interpolateSpring } from "@/lib/spring";
import { cn } from "@/lib/utils";

interface SubtitleWordProps {
  word: string;
  index: number;
  startTime: number;
  endTime: number;
  currentTime: number;
  className?: string;
}

export const SubtitleWord: React.FC<SubtitleWordProps> = ({
  word, index, startTime, endTime, currentTime, className,
}) => {
  const progress = (currentTime - startTime) / (endTime - startTime);
  const clamped = Math.max(0, Math.min(1, progress));
  
  const opacity = interpolate(clamped, [0, 0.1, 0.9, 1], [0, 1, 1, 0]);
  const y = interpolate(clamped, [0, 0.1, 0.9, 1], [20, 0, 0, -10]);
  const scale = interpolate(clamped, [0, 0.2, 0.8, 1], [0.8, 1.1, 1, 1]);
  
  return (
    <span
      className={cn("subtitle-word inline-block", className)}
      style={{
        opacity,
        transform: `translateY(${y}px) scale(${scale})`,
        transition: "transform 0.1s ease-out, opacity 0.1s ease-out",
      }}
    >
      {word}
    </span>
  );
};

interface KineticTypographyProps {
  words: Array<{ word: string; start: number; end: number }>;
  currentTime: number;
  className?: string;
  style?: React.CSSProperties;
}

export const KineticTypography: React.FC<KineticTypographyProps> = ({
  words, currentTime, className, style,
}) => {
  return (
    <div className={cn("kinetic-typography flex flex-wrap justify-center gap-1", className)} style={style}>
      {words.map((w, i) => (
        <SubtitleWord
          key={i}
          word={w.word}
          index={i}
          startTime={w.start}
          endTime={w.end}
          currentTime={currentTime}
        />
      ))}
    </div>
  );
};

interface CounterProps {
  from: number;
  to: number;
  duration: number;
  currentTime: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

export const Counter: React.FC<CounterProps> = ({
  from, to, duration, currentTime, decimals = 0, prefix = "", suffix = "", className,
}) => {
  const progress = Math.min(1, currentTime / duration);
  const eased = 1 - Math.pow(1 - progress, 3);
  const value = from + (to - from) * eased;
  const display = value.toFixed(decimals);
  
  return (
    <span className={cn("counter font-mono tabular-nums", className)}>
      {prefix}{display}{suffix}
    </span>
  );
};

interface IconCardProps {
  icon: React.ReactNode;
  title: string;
  description?: string;
  animation?: VisualAnimation;
  delay?: number;
  className?: string;
}

export const IconCard: React.FC<IconCardProps> = ({
  icon, title, description, animation = "fade", delay = 0, className,
}) => {
  return (
    <div
      className={cn("icon-card p-4 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10", className)}
      style={{ animationDelay: `${delay}s` }}
    >
      <div className="text-4xl mb-2">{icon}</div>
      <h3 className="font-semibold text-lg">{title}</h3>
      {description && <p className="text-sm text-slate-300 mt-1">{description}</p>}
    </div>
  );
};

interface StatRowProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  trend?: "up" | "down" | "neutral";
  className?: string;
}

export const StatRow: React.FC<StatRowProps> = ({
  label, value, icon, trend = "neutral", className,
}) => {
  const trendColors = {
    up: "text-emerald-400",
    down: "text-red-400",
    neutral: "text-slate-400",
  };

  return (
    <div className={cn("stat-row flex items-center justify-between p-3 rounded-lg bg-white/5", className)}>
      <div className="flex items-center gap-2">
        {icon && <span>{icon}</span>}
        <span className="text-slate-300">{label}</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="font-mono font-semibold tabular-nums">{value}</span>
        <span className={cn("text-sm", trendColors[trend])}>
          {trend === "up" && "↑"} {trend === "down" && "↓"}
        </span>
      </div>
    </div>
  );
}

interface ProgressRingProps {
  progress: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export const ProgressRing: React.FC<ProgressRingProps> = ({
  progress, size = 60, strokeWidth = 6, className,
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - progress);
  
  return (
    <svg width={size} height={size} className={cn("progress-ring", className)}>
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="var(--brand-primary)"
        strokeWidth={strokeWidth}
        opacity={0.2}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="var(--brand-accent)"
        strokeWidth={strokeWidth}
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        style={{ transition: "stroke-dashoffset 0.5s ease-out" }}
      />
      <text
        x={size / 2}
        y={size / 2 + 4}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={size * 0.3}
        fontWeight="bold"
        fill="var(--brand-text)"
      >
        {Math.round(progress * 100)}%
      </text>
    </svg>
  );
}

interface SceneTransitionProps {
  children: React.ReactNode;
  type: "crossfade" | "slide" | "zoom" | "none";
  progress: number;
  direction?: "forward" | "backward";
}

export const SceneTransition: React.FC<SceneTransitionProps> = ({
  children, type, progress, direction = "forward",
}) => {
  const dir = direction === "forward" ? 1 : -1;
  
  switch (type) {
    case "crossfade": {
      const opacity = interpolate(progress, [0, 1], [0, 1]);
      return <div style={{ opacity }}>{children}</div>;
    }
    case "slide": {
      const x = interpolate(progress, [0, 1], [dir * 100, 0]);
      const opacity = interpolate(progress, [0, 0.2, 1], [0, 1, 1]);
      return (
        <div style={{ transform: `translateX(${x}%)`, opacity }}>
          {children}
        </div>
      );
    }
    case "zoom": {
      const scale = interpolate(progress, [0, 1], [0.95, 1]);
      const opacity = interpolate(progress, [0, 0.3, 1], [0, 1, 1]);
      return (
        <div style={{ transform: `scale(${scale})`, opacity }}>
          {children}
        </div>
      );
    }
    default:
      return <>{children}</>;
  }
}

interface VisualElementRendererProps {
  element: VisualElement;
  frame: number;
  fps: number;
  sceneStartFrame: number;
  className?: string;
}

export const VisualElementRenderer: React.FC<VisualElementRendererProps> = ({
  element, frame, fps, sceneStartFrame, className,
}) => {
  const localFrame = frame - sceneStartFrame;
  const springVal = createSpringValue(localFrame, fps, springPresets.pop);
  const progress = springVal;
  
  const getAnimationStyle = () => {
    switch (element.animation) {
      case "fade":
        return { opacity: progress };
      case "slide-up":
        return { 
          opacity: progress, 
          transform: `translateY(${interpolate(progress, [0, 1], [30, 0])}px)` 
        };
      case "pop":
        return { 
          opacity: progress, 
          transform: `scale(${interpolate(progress, [0, 1], [0.5, 1])})` 
        };
      case "draw":
        return { 
          strokeDasharray: "1000", 
          strokeDashoffset: interpolate(progress, [0, 1], [1000, 0]) 
        };
      case "typewriter":
        return { 
          width: `${progress * 100}%`, 
          overflow: "hidden", 
          whiteSpace: "nowrap" 
        };
      default:
        return { opacity: progress };
    }
  };
  
  const style = getAnimationStyle();
  
  switch (element.type) {
    case "icon":
      return (
        <div className={cn("visual-icon flex items-center justify-center", className)} style={style}>
          <span className="text-6xl">{element.content}</span>
        </div>
      );
    case "text-card":
      return (
        <div className={cn("visual-text-card p-6 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10 text-center", className)} style={style}>
          <p className="text-lg leading-relaxed">{element.content}</p>
        </div>
      );
    case "counter":
      return (
        <Counter
          from={0}
          to={element.value || 100}
          duration={1}
          currentTime={localFrame / fps}
          className={cn("text-4xl font-bold", className)}
        />
      );
    case "chart":
      return (
        <div className={cn("visual-chart", className)} style={style}>
          <ProgressRing progress={0.7} size={120} />
        </div>
      );
    case "image":
      return (
        <img 
          src={element.content} 
          alt="" 
          className={cn("visual-image max-w-full h-auto rounded-lg", className)} 
          style={style}
        />
      );
    default:
      return null;
  }
};

export default VisualElementRenderer