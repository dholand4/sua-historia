import { useId } from 'react';
import { SparkleSvg } from './style';
import type { IGeminiSparkleGlobalProps } from './types';

export function GeminiSparkleGlobal({
  size = 16,
  animate = false,
  className,
}: IGeminiSparkleGlobalProps) {
  const gradId = useId();

  return (
    <SparkleSvg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      $size={size}
      $animate={animate}
      className={className}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#7FCFFF" />
          <stop offset="38%" stopColor="#4C8BF5" />
          <stop offset="72%" stopColor="#9B72CB" />
          <stop offset="100%" stopColor="#D96570" />
        </linearGradient>
      </defs>
      <path
        d="M12 1.5C12.75 7.45 16.55 11.25 22.5 12C16.55 12.75 12.75 16.55 12 22.5C11.25 16.55 7.45 12.75 1.5 12C7.45 11.25 11.25 7.45 12 1.5Z"
        fill={`url(#${gradId})`}
      />
    </SparkleSvg>
  );
}
