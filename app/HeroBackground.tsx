"use client";
import Antigravity from "./Antigravity";

export default function HeroBackground() {
    return (
        <div className="hero-bg">
            <Antigravity
                colors={["#5046d1", "#7c3aed", "#2d239c"]}
                lightMode
                count={1200}
                particleSize={1.6}
                opacity={0.9}
                ambient={0.35}
            />
        </div>
    );
}