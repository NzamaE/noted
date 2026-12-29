"use client";
import Antigravity from "./Antigravity";

export default function HeroBackground() {
  return (
    <div className="hero-bg">
      <Antigravity
        colors={["#5046d1", "#8b83ea", "#2d239c"]}
        lightMode
        count={600}
        particleSize={0.9}
        opacity={0.5}
      />
    </div>
  );
}