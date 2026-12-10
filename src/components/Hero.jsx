import React from "react";
import "./Hero.css";

const HERO_PARTICLES = [
  {
    left: "14%",
    size: 3,
    dur: "7.8s",
    delay: "-1.1s",
    drift: "-14px",
    alpha: 0.48,
    color: "#fbbf24",
  },
  {
    left: "19%",
    size: 2.5,
    dur: "9.2s",
    delay: "-4.2s",
    drift: "12px",
    alpha: 0.42,
    color: "#fde047",
  },
  {
    left: "24%",
    size: 3.5,
    dur: "7.2s",
    delay: "-2.6s",
    drift: "16px",
    alpha: 0.54,
    color: "#fb923c",
  },
  {
    left: "29%",
    size: 3,
    dur: "8.6s",
    delay: "-5.8s",
    drift: "-10px",
    alpha: 0.46,
    color: "#facc15",
  },
  {
    left: "34%",
    size: 3.5,
    dur: "8.1s",
    delay: "-0.8s",
    drift: "14px",
    alpha: 0.52,
    color: "#67e8f9",
  },
  {
    left: "39%",
    size: 2.5,
    dur: "9.8s",
    delay: "-3.5s",
    drift: "-12px",
    alpha: 0.44,
    color: "#38bdf8",
  },
  {
    left: "44%",
    size: 4,
    dur: "7.6s",
    delay: "-6.1s",
    drift: "10px",
    alpha: 0.56,
    color: "#38bdf8",
  },
  {
    left: "49%",
    size: 3,
    dur: "8.9s",
    delay: "-2.1s",
    drift: "-15px",
    alpha: 0.52,
    color: "#7dd3fc",
  },
  {
    left: "53%",
    size: 4,
    dur: "9.4s",
    delay: "-5.1s",
    drift: "9px",
    alpha: 0.56,
    color: "#60a5fa",
  },
  {
    left: "58%",
    size: 3,
    dur: "7.4s",
    delay: "-1.7s",
    drift: "-14px",
    alpha: 0.48,
    color: "#a78bfa",
  },
  {
    left: "63%",
    size: 3.5,
    dur: "9.6s",
    delay: "-6.9s",
    drift: "15px",
    alpha: 0.52,
    color: "#c084fc",
  },
  {
    left: "68%",
    size: 2.5,
    dur: "8.4s",
    delay: "-3.0s",
    drift: "-9px",
    alpha: 0.44,
    color: "#f472b6",
  },
  {
    left: "73%",
    size: 3.5,
    dur: "8.7s",
    delay: "-6.4s",
    drift: "12px",
    alpha: 0.54,
    color: "#e879f9",
  },
  {
    left: "78%",
    size: 3,
    dur: "9.9s",
    delay: "-2.2s",
    drift: "-13px",
    alpha: 0.48,
    color: "#f472b6",
  },
  {
    left: "84%",
    size: 3,
    dur: "8.3s",
    delay: "-4.7s",
    drift: "11px",
    alpha: 0.45,
    color: "#c084fc",
  },
  {
    left: "26%",
    size: 2.5,
    dur: "10.4s",
    delay: "-8.0s",
    drift: "18px",
    alpha: 0.4,
    color: "#fde047",
  },
  {
    left: "46%",
    size: 3,
    dur: "10.1s",
    delay: "-4.5s",
    drift: "-16px",
    alpha: 0.46,
    color: "#67e8f9",
  },
  {
    left: "66%",
    size: 3,
    dur: "9.5s",
    delay: "-7.6s",
    drift: "14px",
    alpha: 0.46,
    color: "#e879f9",
  },
];

export default function Hero() {
  return (
    <main className="hero">
      <div className="hero__particles" aria-hidden="true">
        {HERO_PARTICLES.map((particle, index) => (
          <span
            className="hero__particle"
            key={index}
            style={{
              left: particle.left,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              backgroundColor: particle.color,
              boxShadow: `0 0 ${particle.size * 3.5}px ${particle.color}`,
              "--p-dur": particle.dur,
              "--p-delay": particle.delay,
              "--p-drift": particle.drift,
              "--p-alpha": particle.alpha,
            }}
          />
        ))}
      </div>
      <h1 className="hero__title">
        <span className="hero__line hero__line--first">
          <span className="hero__desktop">Ideas deserve</span>
          <span className="hero__mobile">Ideas</span>
        </span>
        <span className="hero__line">
          <span className="hero__desktop">to exist.</span>
          <span className="hero__mobile">deserve</span>
          <span className="hero__mobile">to exist.</span>
        </span>
      </h1>
    </main>
  );
}
