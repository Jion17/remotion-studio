import React from "react";
import type { Storyboard } from "@/types/storyboard";
import { Explainer } from "./Explainer";

/** 1080x1920 (9:16) — layout vertikal. */
export const ShortsExplainer: React.FC<Storyboard> = (props) => <Explainer {...props} layout="portrait" />;
