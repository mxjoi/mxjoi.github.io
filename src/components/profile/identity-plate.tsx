"use client";

import { motion, useMotionValueEvent, useTransform } from "framer-motion";
import Image from "next/image";
import { useState } from "react";
import { identity } from "@/content/profile";
import { HeadCanvas, TURN_ENDS } from "./head-canvas";
import { useScan } from "./scan-provider";
import { Tracker, type Target } from "./tracker";

const { photo } = identity;
/** Once the head stops turning, the photograph takes this share of the scan to appear. */
const PHOTO_SHOWN = TURN_ENDS + 0.16;

const headTargets: Target[] = photo
  ? [{ at: 0, left: 22, top: 9, width: 56, height: 61 }]
  : [
      { at: 0, left: 22, top: 9, width: 56, height: 61 },
      { at: TURN_ENDS, left: 34, top: 32, width: 32, height: 13 },
      { at: 0.77, left: 37, top: 52, width: 26, height: 13 },
      { at: 0.9, left: 24, top: 9, width: 52, height: 60 },
    ];

const photoTargets: Target[] = photo
  ? [
      { at: PHOTO_SHOWN - 0.06, ...photo.eyes },
      { at: 0.86, ...photo.mouth },
      { at: 0.94, ...photo.face },
    ]
  : [];

export function IdentityPlate() {
  const { progress, complete } = useScan();
  const [onPhoto, setOnPhoto] = useState(false);
  useMotionValueEvent(progress, "change", (value) =>
    setOnPhoto(photo !== null && value >= PHOTO_SHOWN - 0.06),
  );
  const beam = useTransform(progress, (value) => `${value * 100}%`);
  const photoClip = useTransform(
    progress,
    [TURN_ENDS, PHOTO_SHOWN],
    ["inset(0 0 100% 0)", "inset(0 0 0% 0)"],
  );

  return (
    <div className="plate @container-size relative h-[23rem] overflow-hidden sm:h-[30rem] lg:h-full lg:min-h-[34rem]">
      {/* A square as tall as the plate keeps the frame aligned with the head at any width. */}
      {!(photo && complete) && (
        <div className="absolute inset-y-0 left-1/2 aspect-square -translate-x-1/2">
          <HeadCanvas />
          {!onPhoto && <Tracker targets={headTargets} className="text-ground" />}
        </div>
      )}

      {photo && (
        <motion.div data-photo style={{ clipPath: photoClip }} className="plate absolute inset-0">
          {/* The square photograph covers the plate from its top left corner. */}
          <div className="absolute top-0 left-0 aspect-square w-[calc(max(100cqw,100cqh)+2px)]">
            <Image
              src={photo.src}
              alt={`Portrait of ${identity.name}`}
              fill
              priority
              sizes="(min-width: 64rem) 44rem, 100vw"
              className="object-cover mix-blend-multiply brightness-125 grayscale"
            />
            {onPhoto && <Tracker targets={photoTargets} className="text-white" />}
          </div>
        </motion.div>
      )}

      <div aria-hidden className="plate-lines absolute inset-0" />

      {!complete && (
        <motion.div aria-hidden style={{ top: beam }} className="absolute inset-x-0 h-0">
          <div className="absolute inset-x-0 bottom-0 h-20 bg-linear-to-t from-white/45 to-transparent" />
          <div className="absolute inset-x-0 h-0.5 bg-white" />
        </motion.div>
      )}
    </div>
  );
}
