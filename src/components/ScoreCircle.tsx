interface ScoreCircleProps {
  score: number;
  label: string;
  size?: 'small' | 'large';
}

export function ScoreCircle({ score, label, size = 'large' }: ScoreCircleProps) {
  const radius = size === 'large' ? 70 : 40;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  const getColor = (score: number) => {
    if (score >= 80) return '#10b981';
    if (score >= 60) return '#3b82f6';
    if (score >= 40) return '#f59e0b';
    return '#ef4444';
  };

  const color = getColor(score);

  return (
    <div className="flex flex-col items-center">
      <div className={`relative ${size === 'large' ? 'w-44 h-44' : 'w-24 h-24'}`}>
        <svg className="transform -rotate-90" viewBox="0 0 160 160">
          <circle
            cx="80"
            cy="80"
            r={radius}
            stroke="currentColor"
            strokeWidth={size === 'large' ? '12' : '8'}
            fill="transparent"
            className="text-gray-200 dark:text-gray-700"
          />
          <circle
            cx="80"
            cy="80"
            r={radius}
            stroke={color}
            strokeWidth={size === 'large' ? '12' : '8'}
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`font-bold ${size === 'large' ? 'text-4xl' : 'text-2xl'} text-gray-900 dark:text-white`}>
            {score}
          </span>
        </div>
      </div>
      <p className={`mt-3 font-medium text-gray-700 dark:text-gray-300 ${size === 'large' ? 'text-lg' : 'text-sm'}`}>
        {label}
      </p>
    </div>
  );
}
