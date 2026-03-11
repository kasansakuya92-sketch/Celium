import React from 'react';

export default function ProgressDonut({ percentage, color = 'var(--accent-cyan)', size = 48 }) {
    // Scale the size with the root font-size by using em-like multiplier
    // size prop is treated as the base pixel value at 14px font; we scale up proportionally
    const scaledSize = size * 1.15;
    const strokeWidth = Math.max(3, scaledSize * 0.1);
    const radius = (scaledSize - strokeWidth * 2) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (percentage / 100) * circumference;
    const labelSize = Math.max(9, scaledSize * 0.24);

    return (
        <div className="progress-donut" style={{ width: scaledSize, height: scaledSize, flexShrink: 0 }}>
            <svg width={scaledSize} height={scaledSize}>
                <circle
                    className="progress-donut-bg"
                    cx={scaledSize / 2}
                    cy={scaledSize / 2}
                    r={radius}
                    strokeWidth={strokeWidth}
                />
                <circle
                    className="progress-donut-fill"
                    cx={scaledSize / 2}
                    cy={scaledSize / 2}
                    r={radius}
                    stroke={color}
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    strokeWidth={strokeWidth}
                />
            </svg>
            <div className="progress-donut-label" style={{ color, fontSize: labelSize }}>
                {percentage}%
            </div>
        </div>
    );
}
