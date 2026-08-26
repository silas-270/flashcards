"use client";

import type { ReactNode } from "react";
import {
  AnimatePresence,
  motion,
  useDragControls,
  type PanInfo,
} from "framer-motion";

export function BottomSheet({
  open,
  onClose,
  title,
  headerAction,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  headerAction?: { label: string; onClick: () => void };
  children: ReactNode;
}) {
  const dragControls = useDragControls();

  const handleDragEnd = (
    _: PointerEvent | MouseEvent | TouchEvent,
    info: PanInfo
  ) => {
    if (info.offset.y > 100 || info.velocity.y > 500) {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="backdrop"
            className="fixed inset-0 z-40"
            style={{ background: "var(--scrim)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />
          <motion.div
            key="panel"
            className="fixed inset-x-0 bottom-0 z-50 flex max-h-[75vh] flex-col rounded-t-[24px] px-5 pt-3"
            style={{
              background: "var(--bg-elevated)",
              boxShadow: "var(--shadow-card)",
              paddingBottom: "calc(env(safe-area-inset-bottom) + 20px)",
            }}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            drag="y"
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0 }}
            dragElastic={0.3}
            onDragEnd={handleDragEnd}
          >
            <div
              className="flex shrink-0 cursor-grab touch-none flex-col items-center pb-1 pt-1"
              onPointerDown={(e) => dragControls.start(e)}
            >
              <div
                className="h-1 w-9 rounded-full"
                style={{ background: "var(--text-tertiary)" }}
              />
            </div>
            <div className="mb-2 flex shrink-0 items-center justify-between py-1">
              <h2 className="text-[20px] font-semibold">{title}</h2>
              <div className="flex items-center gap-4">
                {headerAction && (
                  <button
                    onClick={headerAction.onClick}
                    className="text-[14px] font-medium"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {headerAction.label}
                  </button>
                )}
                <button
                  onClick={onClose}
                  className="text-[14px] font-semibold"
                  style={{ color: "var(--accent)" }}
                >
                  Fertig
                </button>
              </div>
            </div>
            <div className="overflow-y-auto pb-1">{children}</div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
