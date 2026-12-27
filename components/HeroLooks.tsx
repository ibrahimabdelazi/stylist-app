"use client";
import { useState } from "react";
import Board, { artPieces } from "./Board";
import { LOOKS } from "@/lib/art";

const TABS = [
  ["فرح", LOOKS.weddingWomen, LOOKS.weddingMen], ["شغل", LOOKS.workWomen, LOOKS.workMen],
  ["خروجة", LOOKS.outingWomen, LOOKS.outingMen], ["عزاء", LOOKS.condolenceWomen, LOOKS.condolenceMen],
] as const;

export default function HeroLooks() {
  const [at, setAt] = useState(0), [, women, men] = TABS[at];
  return (
    <div className="heroLooks">
      <div className="chips"><b>رايح</b>{TABS.map(([name], i) => <button key={name} className={`chip ${i === at ? "on" : ""}`} aria-pressed={i === at} onClick={() => setAt(i)}>{name}</button>)}</div>
      <div className="pairBoards"><Board pieces={artPieces([...women])} /><Board pieces={artPieces([...men])} /></div>
    </div>
  );
}
