"use client";

import { motion, MotionConfig } from "framer-motion";

interface RealisticPetalSpec {
  id: number;
  left: string;
  size: number;
  duration: number;
  delay: number;
  driftX: number;
  flutterX: number;
  rotateStart: number;
  rotateMid: number;
  rotateEnd: number;
  scaleXFlutter: number[];
  baseColor: string;
  tipColor: string;
  veinColor: string;
  variant: "teardrop" | "broad" | "pointed";
}

const PETALS: RealisticPetalSpec[] = [
  {
    id: 1,
    left: "6%",
    size: 36,
    duration: 14,
    delay: 0,
    driftX: 46,
    flutterX: 16,
    rotateStart: -18,
    rotateMid: 68,
    rotateEnd: 155,
    scaleXFlutter: [1, 0.72, 1, 0.78, 1],
    baseColor: "#c8a4f5",
    tipColor: "#f3e8ff",
    veinColor: "#8b5cf6",
    variant: "teardrop",
  },
  {
    id: 2,
    left: "21%",
    size: 28,
    duration: 16.5,
    delay: 2.4,
    driftX: -42,
    flutterX: -14,
    rotateStart: 22,
    rotateMid: -54,
    rotateEnd: -135,
    scaleXFlutter: [1, 0.76, 1, 0.7, 1],
    baseColor: "#d8bdf8",
    tipColor: "#faf5ff",
    veinColor: "#9333ea",
    variant: "broad",
  },
  {
    id: 3,
    left: "38%",
    size: 44,
    duration: 15,
    delay: 1.2,
    driftX: 52,
    flutterX: 18,
    rotateStart: -12,
    rotateMid: 84,
    rotateEnd: 182,
    scaleXFlutter: [1, 0.68, 1, 0.75, 1],
    baseColor: "#b78cf0",
    tipColor: "#f5edff",
    veinColor: "#7e22ce",
    variant: "pointed",
  },
  {
    id: 4,
    left: "55%",
    size: 32,
    duration: 17.5,
    delay: 3.8,
    driftX: -48,
    flutterX: -15,
    rotateStart: 14,
    rotateMid: -72,
    rotateEnd: -168,
    scaleXFlutter: [1, 0.74, 1, 0.71, 1],
    baseColor: "#cfb0f7",
    tipColor: "#f9f5ff",
    veinColor: "#8b5cf6",
    variant: "teardrop",
  },
  {
    id: 5,
    left: "72%",
    size: 40,
    duration: 14.8,
    delay: 0.8,
    driftX: 38,
    flutterX: 15,
    rotateStart: -24,
    rotateMid: 62,
    rotateEnd: 148,
    scaleXFlutter: [1, 0.7, 1, 0.77, 1],
    baseColor: "#c29cf2",
    tipColor: "#f3e8ff",
    veinColor: "#7e22ce",
    variant: "broad",
  },
  {
    id: 6,
    left: "87%",
    size: 34,
    duration: 16,
    delay: 2.9,
    driftX: -44,
    flutterX: -16,
    rotateStart: 19,
    rotateMid: -64,
    rotateEnd: -152,
    scaleXFlutter: [1, 0.73, 1, 0.69, 1],
    baseColor: "#d3b5f8",
    tipColor: "#faf5ff",
    veinColor: "#9333ea",
    variant: "pointed",
  },
];

function PetalShape({
  variant,
  gradId,
  veinColor,
}: {
  variant: RealisticPetalSpec["variant"];
  gradId: string;
  veinColor: string;
}) {
  if (variant === "broad") {
    return (
      <>
        <path
          d="M16 3C9.5 3 4.5 9.5 5.5 17.5C6.3 23.5 11.2 28.5 16 29C20.8 28.5 25.7 23.5 26.5 17.5C27.5 9.5 22.5 3 16 3Z"
          fill={`url(#${gradId})`}
        />
        <path
          d="M16 6.5C15.4 13.5 16.4 20.5 16 26.5"
          stroke={veinColor}
          strokeOpacity="0.24"
          strokeWidth="1.1"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M15.8 13C12.8 11.5 10.4 11.8 8.8 13.2M16.2 17.5C19.4 16 21.8 16.4 23.4 18"
          stroke={veinColor}
          strokeOpacity="0.16"
          strokeWidth="0.9"
          strokeLinecap="round"
          fill="none"
        />
      </>
    );
  }

  if (variant === "pointed") {
    return (
      <>
        <path
          d="M16 2C11.2 7.5 6.5 13 7.2 19.5C7.8 24.8 11.8 28.5 16 29.5C20.2 28.5 24.2 24.8 24.8 19.5C25.5 13 20.8 7.5 16 2Z"
          fill={`url(#${gradId})`}
        />
        <path
          d="M16 5.5C16.5 13 15.3 20.5 16 27"
          stroke={veinColor}
          strokeOpacity="0.25"
          strokeWidth="1.1"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M15.9 14C13 12.8 10.8 13.4 9.5 15M16.1 19C19 17.8 21.2 18.4 22.5 20"
          stroke={veinColor}
          strokeOpacity="0.16"
          strokeWidth="0.9"
          strokeLinecap="round"
          fill="none"
        />
      </>
    );
  }

  return (
    <>
      <path
        d="M16 2.5C10.2 7.2 6.2 13.2 6.8 19.8C7.3 24.8 11.5 28.4 16 29.2C20.5 28.4 24.7 24.8 25.2 19.8C25.8 13.2 21.8 7.2 16 2.5Z"
        fill={`url(#${gradId})`}
      />
      <path
        d="M16 6C15.5 13 16.5 20 16 26.8"
        stroke={veinColor}
        strokeOpacity="0.24"
        strokeWidth="1.1"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M15.8 13.5C13 12 10.7 12.5 9.2 14M16.2 18.5C19 17 21.3 17.5 22.8 19"
        stroke={veinColor}
        strokeOpacity="0.16"
        strokeWidth="0.9"
        strokeLinecap="round"
        fill="none"
      />
    </>
  );
}

export function FloatingPetals() {
  return (
    <MotionConfig reducedMotion="user">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        {PETALS.map((petal) => {
          const gradId = `realistic-petal-grad-${petal.id}`;
          const height = Math.round(petal.size * 1.05);

          return (
            <motion.svg
              key={petal.id}
              width={petal.size}
              height={height}
              viewBox="0 0 32 32"
              fill="none"
              style={{ left: petal.left }}
              initial={{
                y: -48,
                x: 0,
                rotate: petal.rotateStart,
                scaleX: 1,
                opacity: 0,
              }}
              animate={{
                y: ["-8vh", "108vh"],
                x: [
                  0,
                  petal.driftX * 0.45 + petal.flutterX,
                  petal.driftX - petal.flutterX * 0.6,
                  petal.driftX * 0.65 + petal.flutterX * 0.4,
                  0,
                ],
                rotate: [
                  petal.rotateStart,
                  petal.rotateMid * 0.5,
                  petal.rotateMid,
                  petal.rotateEnd,
                ],
                scaleX: petal.scaleXFlutter,
                opacity: [0, 0.72, 0.72, 0.65, 0],
              }}
              transition={{
                duration: petal.duration,
                delay: petal.delay,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute top-0 drop-shadow-[0_6px_12px_rgba(104,40,162,0.12)] will-change-transform"
            >
              <defs>
                <radialGradient
                  id={gradId}
                  cx="35%"
                  cy="22%"
                  r="75%"
                  fx="30%"
                  fy="18%"
                >
                  <stop offset="0%" stopColor={petal.tipColor} stopOpacity="0.95" />
                  <stop offset="65%" stopColor={petal.baseColor} stopOpacity="0.78" />
                  <stop offset="100%" stopColor={petal.veinColor} stopOpacity="0.42" />
                </radialGradient>
              </defs>
              <PetalShape
                variant={petal.variant}
                gradId={gradId}
                veinColor={petal.veinColor}
              />
            </motion.svg>
          );
        })}
      </div>
    </MotionConfig>
  );
}