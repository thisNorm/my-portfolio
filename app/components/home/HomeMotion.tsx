"use client";

import { useEffect } from "react";
import { startScenes } from "./scenes";

export default function HomeMotion() {
  useEffect(() => {
    const home = document.getElementById("home");
    if (!home || home.dataset.initialized) return;
    home.dataset.initialized = "true";
    startScenes();
  }, []);
  return null;
}
