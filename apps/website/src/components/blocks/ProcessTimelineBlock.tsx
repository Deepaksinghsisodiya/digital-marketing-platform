"use client";

import React from "react";
import type { CmsBlock } from "../../lib/cms";
import { ProcessSteps } from "./ProcessSteps";

export const ProcessTimelineBlock: React.FC<{ block: CmsBlock }> = ({ block }) => {
  return <ProcessSteps block={block} />;
};
