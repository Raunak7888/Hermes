// src/features/messages/DateSeparator.tsx

import { formatDateSeparator } from "../../utils/date";

export function DateSeparator({ timestamp }: { timestamp: string }) {
  return (
    <div
      className="flex items-center gap-3! px-4! py-3.5! select-none"
      aria-hidden="true"
    >
      <div className="flex-1 h-px! bg-white/20" />
      <span className="
        text-[10.5px]! text-(--text-muted) font-mono tracking-[0.04em]
        px-2.5! py-0.75!
        bg-(--bg-elevated) border border-(--border-faint) rounded-full
      ">
        {formatDateSeparator(timestamp)}
      </span>
      <div className="flex-1 h-px! bg-white/20" />
    </div>
  )
}