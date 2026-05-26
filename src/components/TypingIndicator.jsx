/**
 * Animated three-dot typing indicator shown while the assistant placeholder
 * is empty (i.e., before the first token arrives from the stream).
 *
 * Uses staggered `animationDelay` so the dots bounce in sequence rather than
 * simultaneously, mimicking a natural "typing" rhythm.
 */
export function TypingIndicator() {
  return (
    <div className="flex gap-2.5 py-1 animate-fade-in-up" aria-label="Assistant is typing" role="status">
      {/* Mirror the AI avatar from MessageBubble */}
      <div className="flex-none self-start mt-1.5">
        <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-[11px] font-bold text-white shadow-md shadow-indigo-600/30 select-none">
          AI
        </div>
      </div>

      {/* Bubble with bouncing dots */}
      <div className="bg-[#1c1c24] border border-gray-700/60 rounded-2xl rounded-tl-sm px-4 py-3.5 shadow-sm">
        <div className="flex items-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="block w-2 h-2 rounded-full bg-gray-400 animate-bounce-dot"
              style={{ animationDelay: `${i * 0.18}s` }}
              aria-hidden="true"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
