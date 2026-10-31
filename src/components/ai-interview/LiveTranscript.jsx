"use client";

import React from "react";
import ConversationPanel from "./ConversationPanel";

/**
 * LiveTranscript
 * Modular wrapper matching requested component architecture
 */
export default function LiveTranscript(props) {
  return <ConversationPanel {...props} />;
}
