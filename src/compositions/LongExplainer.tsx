import React from "react";
import type { Storyboard } from "@/types/storyboard";
import { Explainer } from "./Explainer";

/** 1920x1080 (16:9) — karakter di kiri, konten di kanan. */
export const LongExplainer: React.FC<Storyboard> = (props) => <Explainer {...props} layout="landscape" />;
