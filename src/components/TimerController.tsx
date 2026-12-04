import React, { useEffect, useState } from 'react';
import { Clock, Pause, Play, RotateCcw } from 'lucide-react';

interface TimerControllerProps {
  sectionId: string;
  allocatedMinutes: number;
}

export const TimerController: React.FC<TimerControllerProps> = ({
  sectionId,
  allocatedMinutes,
}) => {
  const allocatedSeconds = allocatedMinutes * 60;
  const [remainingSeconds, setRemainingSeconds] = useState(allocatedSeconds);
  const [totalElapsedSeconds, setTotalElapsedSeconds] = useState(0);
  const [running, setRunning] = useState(false);

  // Reset countdown automatically when switching to a different student section
  useEffect(() => {
    setRemainingSeconds(allocatedMinutes * 60);
  }, [sectionId, allocatedMinutes]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRemainingSeconds((prev) => prev - 1);
      setTotalElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const isOvertime = remainingSeconds < 0;
  const absRem = Math.abs(remainingSeconds);
  const remMins = Math.floor(absRem / 60);
  const remSecs = absRem % 60;
  const formattedCountdown = `${isOvertime ? '-' : ''}${String(remMins).padStart(
    2,
    '0'
  )}:${String(remSecs).padStart(2, '0')}`;

  const totMins = Math.floor(totalElapsedSeconds / 60);
  const totSecs = totalElapsedSeconds % 60;
  const formattedTotal = `${String(totMins).padStart(2, '0')}:${String(totSecs).padStart(
    2,
    '0'
  )}`;

  const progressRatio = Math.max(
    0,
    Math.min(100, (remainingSeconds / Math.max(1, allocatedSeconds)) * 100)
  );

  return (
    <div className="border border-hairline bg-ivory p-4 space-y-3">
      <div className="flex items-center justify-between text-xs text-muted">
        <div className="flex items-center gap-1.5">
          <Clock className="h-4 w-4 text-bronze" />
          <span>مؤقت القسم التنازلي</span>
        </div>
        <span className="font-medium text-emerald tabular-nums">
          المخصص: {allocatedMinutes} دقائق
        </span>
      </div>

      <div className="flex items-center justify-between gap-3">
        <div>
          <span
            className={`font-display text-3xl font-bold tabular-nums ${
              isOvertime
                ? 'text-red-700'
                : remainingSeconds <= 45
                ? 'text-bronze'
                : 'text-emerald'
            }`}
          >
            {formattedCountdown}
          </span>
          <p className="mt-0.5 text-[11px] text-muted tabular-nums">
            إجمالي العرض المنقضي: {formattedTotal} / 30:00
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-1.5 bg-emerald px-3 py-1.5 text-xs font-medium text-ivory transition-colors hover:bg-teal"
          >
            {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{running ? 'إيقاف' : 'بدء'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setRemainingSeconds(allocatedSeconds);
              setTotalElapsedSeconds(0);
            }}
            className="border border-hairline bg-white p-1.5 text-muted transition-colors hover:border-teal hover:text-emerald"
            title="إعادة ضبط المؤقت"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="h-1.5 w-full overflow-hidden bg-softgray">
        <div
          className={`h-full transition-all duration-500 ${
            isOvertime ? 'bg-red-700' : remainingSeconds <= 45 ? 'bg-bronze' : 'bg-teal'
          }`}
          style={{ width: `${progressRatio}%` }}
        />
      </div>
    </div>
  );
};
