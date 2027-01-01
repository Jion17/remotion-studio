import React from "react";
import type { VisualElement } from "@/types/storyboard";
import type { TimedWord } from "@/components/SceneElements";
import {itemProgress} from "../../templates/motion";
import { itemTimes, pop } from "@/components/diagram/timing";
import { Flow } from "@/components/diagram/Flow";
import { Compare } from "@/components/diagram/Compare";
import { Bars } from "@/components/diagram/Bars";
import { ListView, TimelineView } from "@/components/diagram/ListTimeline";
import { SceneView } from "@/components/diagram/Scene";

export const DIAGRAM_TYPES = ["flow", "compare", "bars", "list", "timeline", "scene"];

export const isDiagram = (v: VisualElement) => DIAGRAM_TYPES.includes(v.type) && !!v.items?.length;

/** Pilih komponen diagram sesuai `type`. Waktu muncul item mengikuti kata `cue` di narasi. */
export const DiagramRenderer: React.FC<{
  element: VisualElement;
  skill?: import("../../types/storyboard").Metadata["visualSkill"];
  words: TimedWord[];
  speechEnd: number;
  frame: number;
  fps: number;
  unit: number;
  vertical: boolean;
}> = ({ skill, element, words, speechEnd, frame, fps, unit, vertical }) => {
  const items = (element.items ?? []).slice(0, element.type === "compare" ? 2 : 6);
  const times = itemTimes(items, words, speechEnd);
  const reveal: typeof pop = (f, rate, at, bounce=true) =>
    itemProgress(skill, f/rate-at, bounce) ?? pop(f,rate,at,bounce);
  const props = { pop: reveal, items, times, frame, fps, unit, vertical, title: element.content };
  const body =
    element.type === "flow" ? <Flow {...props} /> :
    element.type === "compare" ? <Compare {...props} /> :
    element.type === "bars" ? <Bars {...props} /> :
    element.type === "list" ? <ListView {...props} /> :
    element.type === "timeline" ? <TimelineView {...props} /> :
    <SceneView {...props} />;

  const titleIn = Math.min(1, frame / (fps * 0.4));
  return (
    <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 20 * unit }}>
      {element.content && (
        <div
          style={{
            fontSize: 44 * unit, fontWeight: 700, padding: `${6 * unit}px ${28 * unit}px`, borderRadius: 999,
            background: "var(--brand-accent)", color: "var(--brand-background)", opacity: titleIn, transform: `translateY(${(1 - titleIn) * -30}px)`,
          }}
        >
          {element.content}
        </div>
      )}
      {body}
    </div>
  );
};
