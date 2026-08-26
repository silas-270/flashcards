"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useTransform,
  animate,
  type MotionValue,
  type PanInfo,
} from "framer-motion";
import { Check, X } from "lucide-react";
import type { Flashcard } from "@/types/flashcard";
import { useStudyStore } from "@/store/useStudyStore";
import { CardFront, CardBack } from "./CardFace";

const SWIPE_DISTANCE_THRESHOLD = 120;
const SWIPE_VELOCITY_THRESHOLD = 500;

function Stamp({
  x,
  range,
  output,
  color,
  wash,
  rotate,
  icon,
}: {
  x: MotionValue<number>;
  range: [number, number];
  output: [number, number];
  color: string;
  wash: string;
  rotate: number;
  icon: React.ReactNode;
}) {
  const opacity = useTransform(x, range, output);
  const scale = useTransform(x, range, [output[0] * 0.4 + 0.6, output[1] * 0.4 + 0.6]);
  return (
    <motion.div
      className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
      style={{ opacity }}
    >
      <motion.div
        className="flex h-24 w-24 items-center justify-center rounded-full"
        style={{ background: wash, scale, rotate }}
      >
        <div
          className="flex h-16 w-16 items-center justify-center rounded-full"
          style={{ background: color }}
        >
          {icon}
        </div>
      </motion.div>
    </motion.div>
  );
}

export function SwipeCard({ card }: { card: Flashcard }) {
  const isFlipped = useStudyStore((s) => s.isFlipped);
  const flip = useStudyStore((s) => s.flip);
  const reviewCurrent = useStudyStore((s) => s.reviewCurrent);

  const x = useMotionValue(0);
  const dragRotate = useTransform(x, [-260, 0, 260], [-16, 0, 16]);

  // Flip without relying on backface-visibility (unreliable with
  // border-radius/overflow-hidden ancestors on some browsers): rotate the
  // visible face to edge-on, swap which face is rendered, rotate back in.
  const rotateY = useMotionValue(0);
  const [face, setFace] = useState<"front" | "back">("front");

  useEffect(() => {
    const target = isFlipped ? "back" : "front";
    if (target === face) return;
    let cancelled = false;
    (async () => {
      await animate(rotateY, 90, { duration: 0.15, ease: "easeIn" });
      if (cancelled) return;
      setFace(target);
      rotateY.set(-90);
      await animate(rotateY, 0, { duration: 0.15, ease: "easeOut" });
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFlipped]);

  const handleTap = () => {
    flip();
  };

  const handleDragEnd = (
    _: PointerEvent | MouseEvent | TouchEvent,
    info: PanInfo
  ) => {
    const offset = info.offset.x;
    const velocity = info.velocity.x;
    const passedThreshold =
      Math.abs(offset) > SWIPE_DISTANCE_THRESHOLD ||
      Math.abs(velocity) > SWIPE_VELOCITY_THRESHOLD;

    if (!passedThreshold) {
      animate(x, 0, { type: "spring", stiffness: 400, damping: 32 });
      return;
    }

    const direction = offset > 0 || velocity > 0 ? 1 : -1;
    const target = direction * (window.innerWidth * 1.1 + 200);

    animate(x, target, { type: "tween", duration: 0.28, ease: "easeIn" }).then(
      () => reviewCurrent(direction > 0 ? "know" : "again")
    );
  };

  return (
    <motion.div
      className="absolute inset-0"
      style={{ x, rotate: dragRotate }}
      drag={isFlipped ? "x" : false}
      dragElastic={0.6}
      dragMomentum={false}
      onDragEnd={handleDragEnd}
      onTap={!isFlipped ? handleTap : undefined}
      whileTap={!isFlipped ? { scale: 0.98 } : undefined}
    >
      <div className="relative h-full w-full">
        <Stamp
          x={x}
          range={[10, 120]}
          output={[0, 1]}
          color="var(--success)"
          wash="var(--success-wash)"
          rotate={-10}
          icon={<Check size={32} color="var(--accent-on)" strokeWidth={3} />}
        />
        <Stamp
          x={x}
          range={[-120, -10]}
          output={[1, 0]}
          color="var(--danger)"
          wash="var(--danger-wash)"
          rotate={10}
          icon={<X size={32} color="var(--accent-on)" strokeWidth={3} />}
        />

        <div className="perspective h-full w-full">
          <motion.div
            className="h-full w-full overflow-hidden rounded-[28px]"
            style={{
              rotateY,
              background: "var(--bg-elevated)",
              boxShadow: "var(--shadow-card)",
            }}
          >
            {face === "front" ? (
              <CardFront card={card} />
            ) : (
              <CardBack card={card} />
            )}
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
