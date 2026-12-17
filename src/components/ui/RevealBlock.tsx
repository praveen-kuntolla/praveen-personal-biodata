"use client";

import React from "react";
import { motion } from "motion/react";

interface RevealBlockProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
}

export const APPLE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function RevealBlock({
  children,
  className = "",
  delay = 0,
  yOffset = 16,
}: RevealBlockProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{
        duration: 0.58,
        delay,
        ease: APPLE_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
