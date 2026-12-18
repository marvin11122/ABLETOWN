import React, { useState, useRef, useEffect, useCallback } from 'react';

interface KnobProps {
  id?: string;
  label: string;
  value: number; // 0 to 1 or custom range
  min?: number;
  max?: number;
  step?: number;
  defaultValue?: number;
  unit?: string;
  size?: 'sm' | 'md' | 'lg';
  bipolar?: boolean; // Center detent (like Pan, -1 to 1 or -50 to 50)
  color?: string;
  displayFn?: (val: number) => string;
  onChange: (value: number) => void;
}

export const Knob: React.FC<KnobProps> = ({
  id,
  label,
  value,
  min = 0,
  max = 1,
  step = 0.01,
  defaultValue,
  unit = '',
  size = 'md',
  bipolar = false,
  color = '#ff764d',
  displayFn,
  onChange,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const startYRef = useRef(0);
  const startValRef = useRef(value);

  const dimensions = size === 'sm' ? 28 : size === 'lg' ? 44 : 34;
  const radius = dimensions / 2 - 4;
  const circumference = 2 * Math.PI * radius;

  // Knob rotation angle: -135deg (min) to +135deg (max)
  const normVal = Math.max(0, Math.min(1, (value - min) / (max - min)));
  const angle = -135 + normVal * 270;

  // Bipolar center or normal fill
  let strokeDashoffset = circumference;
  let strokeDasharray = `${circumference} ${circumference}`;

  if (bipolar) {
    const centerNorm = (0 - min) / (max - min);
    const diff = normVal - centerNorm;
    const arcFraction = Math.abs(diff) * (270 / 360);
    const strokeLen = arcFraction * circumference;
    strokeDasharray = `${strokeLen} ${circumference}`;
    // Bipolar offset logic
    strokeDashoffset = diff >= 0 ? 0 : strokeLen;
  } else {
    const arcFraction = normVal * (270 / 360);
    const strokeLen = arcFraction * circumference;
    strokeDasharray = `${strokeLen} ${circumference}`;
    strokeDashoffset = 0;
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    startYRef.current = e.clientY;
    startValRef.current = value;
  };

  const handleDoubleClick = () => {
    const resetVal = defaultValue !== undefined ? defaultValue : bipolar ? (min + max) / 2 : min;
    onChange(resetVal);
  };

  const onMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isDragging) return;
      const dy = startYRef.current - e.clientY;
      const range = max - min;
      const sensitivity = e.shiftKey ? 400 : 150; // shift for fine tuning
      const deltaVal = (dy / sensitivity) * range;
      let nextVal = startValRef.current + deltaVal;
      nextVal = Math.max(min, Math.min(max, nextVal));
      if (step > 0) {
        nextVal = Math.round(nextVal / step) * step;
      }
      onChange(nextVal);
    },
    [isDragging, max, min, step, onChange]
  );

  const onMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
      return () => {
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('mouseup', onMouseUp);
      };
    }
  }, [isDragging, onMouseMove, onMouseUp]);

  const formattedDisplay = displayFn
    ? displayFn(value)
    : step < 1
    ? `${value.toFixed(2)}${unit}`
    : `${Math.round(value)}${unit}`;

  return (
    <div id={id} className="flex flex-col items-center select-none group cursor-ns-resize">
      <div
        className="relative flex items-center justify-center"
        style={{ width: dimensions, height: dimensions }}
        onMouseDown={handleMouseDown}
        onDoubleClick={handleDoubleClick}
        title={`${label}: ${formattedDisplay} (Double click to reset, Shift for fine control)`}
      >
        <svg width={dimensions} height={dimensions} className="transform -rotate-90">
          {/* Background Track */}
          <circle
            cx={dimensions / 2}
            cy={dimensions / 2}
            r={radius}
            fill="none"
            stroke="#262626"
            strokeWidth="3.5"
            strokeDasharray={`${circumference * (270 / 360)} ${circumference}`}
            strokeDashoffset="0"
            strokeLinecap="round"
            style={{ transformOrigin: 'center', transform: 'rotate(-45deg)' }}
          />

          {/* Value Ring */}
          <circle
            cx={dimensions / 2}
            cy={dimensions / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="3.5"
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{
              transformOrigin: 'center',
              transform: bipolar
                ? `rotate(${((0 - min) / (max - min)) * 270 - 45}deg)`
                : 'rotate(-45deg)',
            }}
          />
        </svg>

        {/* Knob Body & Pointer */}
        <div
          className="absolute rounded-full bg-[#1b1b1b] border border-[#3e3e3e] shadow-sm flex items-center justify-center transition-colors group-hover:border-[#606060]"
          style={{
            width: dimensions - 8,
            height: dimensions - 8,
            transform: `rotate(${angle}deg)`,
          }}
        >
          {/* Pointer Tick */}
          <div
            className="w-[2px] rounded-full absolute top-[2px]"
            style={{
              height: Math.max(4, (dimensions - 8) / 3),
              backgroundColor: isDragging ? '#ffffff' : color,
            }}
          />
        </div>
      </div>

      {/* Label and Value */}
      {label && (
        <span className="text-[10px] text-[#8e8e8e] group-hover:text-[#b5b5b5] truncate max-w-[54px] text-center mt-0.5 tracking-tight font-medium leading-none">
          {label}
        </span>
      )}
      <span className="text-[9px] font-mono-ableton text-[#686868] group-hover:text-[#ffffff] leading-tight">
        {formattedDisplay}
      </span>
    </div>
  );
};
