'use client';

import React from 'react';

interface RunningCatLoaderProps {
  label?: string;
}

export function RunningCatLoader({
  label = 'Loading...',
}: RunningCatLoaderProps) {
  const strokeColor = '#111827';
  const pinkStripe = '#FAD1D8';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#F6F7F9]/97 backdrop-blur-md px-6 text-slate-900 select-none"
    >
      <div className="flex w-full max-w-sm flex-col items-center text-center space-y-3">
        {/* Faithful Kawaii Sitting Cat SVG with Animated Blinking & Looking Eyes, Moving Head, and Wagging Tail */}
        <div className="relative w-52 h-52 flex items-center justify-center">
          <svg
            viewBox="0 0 230 205"
            className="w-52 h-52 overflow-visible"
            aria-hidden="true"
          >
            {/* Soft Ground Shadow */}
            <ellipse
              cx="110"
              cy="187"
              rx="56"
              ry="7"
              fill="#0F172A"
              className="cat-sitting-shadow"
            />

            {/* Swaying Striped Tail (Right Side, Matching Reference Image) */}
            <g className="cat-sitting-tail">
              <path
                d="M 146 154 C 166 156, 173 144, 175 129 C 177 115, 195 115, 196 130 C 197 152, 182 174, 146 171 Z"
                fill="#FFFFFF"
                stroke={strokeColor}
                strokeWidth="3.6"
                strokeLinejoin="round"
              />
              {/* 3 Pink Tail Stripes */}
              <path
                d="M 175 128 C 182 131, 189 131, 196 127 L 195 135 C 188 139, 181 139, 174 136 Z"
                fill={pinkStripe}
                stroke={strokeColor}
                strokeWidth="2.6"
                strokeLinejoin="round"
              />
              <path
                d="M 171 144 C 178 148, 185 150, 192 148 L 188 156 C 181 157, 174 155, 168 150 Z"
                fill={pinkStripe}
                stroke={strokeColor}
                strokeWidth="2.6"
                strokeLinejoin="round"
              />
              <path
                d="M 157 153 C 161 159, 164 165, 165 170 L 157 171 C 156 166, 153 160, 150 154 Z"
                fill={pinkStripe}
                stroke={strokeColor}
                strokeWidth="2.6"
                strokeLinejoin="round"
              />
            </g>

            {/* Sitting Body & Front Paws */}
            <g>
              {/* Main Sitting Torso */}
              <path
                d="M 76 112 C 66 134, 62 156, 65 171 C 68 181, 80 183, 91 183 L 129 183 C 140 183, 152 181, 155 171 C 158 156, 154 134, 144 112 Z"
                fill="#FFFFFF"
                stroke={strokeColor}
                strokeWidth="3.8"
                strokeLinejoin="round"
              />

              {/* Left Side Body Pink Tabby Triangles */}
              <path
                d="M 69 131 L 85 137 L 66 142 Z"
                fill={pinkStripe}
                stroke={strokeColor}
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <path
                d="M 65 148 L 83 155 L 64 160 Z"
                fill={pinkStripe}
                stroke={strokeColor}
                strokeWidth="3"
                strokeLinejoin="round"
              />

              {/* Right Side Body Pink Tabby Triangles */}
              <path
                d="M 151 131 L 135 137 L 154 142 Z"
                fill={pinkStripe}
                stroke={strokeColor}
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <path
                d="M 155 148 L 137 155 L 156 160 Z"
                fill={pinkStripe}
                stroke={strokeColor}
                strokeWidth="3"
                strokeLinejoin="round"
              />

              {/* Tucked Front Paws */}
              <path
                d="M 88 168 C 88 182, 91 187, 97 187 C 103 187, 106 182, 107 169"
                fill="#FFFFFF"
                stroke={strokeColor}
                strokeWidth="3.6"
                strokeLinecap="round"
              />
              <path
                d="M 113 169 C 114 182, 117 187, 123 187 C 129 187, 132 182, 132 168"
                fill="#FFFFFF"
                stroke={strokeColor}
                strokeWidth="3.6"
                strokeLinecap="round"
              />
            </g>

            {/* Animated Tilting Head + Animated Eyes */}
            <g className="cat-sitting-head">
              {/* Left Ear */}
              <g className="cat-sitting-ear-l">
                <path
                  d="M 48 64 C 41 42, 43 22, 51 18 C 60 15, 76 26, 86 41 Z"
                  fill="#FFFFFF"
                  stroke={strokeColor}
                  strokeWidth="3.8"
                  strokeLinejoin="round"
                />
                <path
                  d="M 54 57 C 50 43, 51 29, 56 27 C 62 25, 73 33, 79 44 Z"
                  fill={pinkStripe}
                  stroke={strokeColor}
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
              </g>

              {/* Right Ear */}
              <g className="cat-sitting-ear-r">
                <path
                  d="M 172 64 C 179 42, 177 22, 169 18 C 160 15, 144 26, 134 41 Z"
                  fill="#FFFFFF"
                  stroke={strokeColor}
                  strokeWidth="3.8"
                  strokeLinejoin="round"
                />
                <path
                  d="M 166 57 C 170 43, 169 29, 164 27 C 158 25, 147 33, 141 44 Z"
                  fill={pinkStripe}
                  stroke={strokeColor}
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
              </g>

              {/* Wide Chubby Kawaii Head Contour */}
              <ellipse
                cx="110"
                cy="79"
                rx="66"
                ry="44"
                fill="#FFFFFF"
                stroke={strokeColor}
                strokeWidth="3.8"
              />

              {/* 3 Forehead Pink Tabby Triangles */}
              <path
                d="M 88 37 L 96 51 L 102 36 Z"
                fill={pinkStripe}
                stroke={strokeColor}
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <path
                d="M 104 35 L 110 49 L 116 35 Z"
                fill={pinkStripe}
                stroke={strokeColor}
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <path
                d="M 118 36 L 124 51 L 132 37 Z"
                fill={pinkStripe}
                stroke={strokeColor}
                strokeWidth="3"
                strokeLinejoin="round"
              />

              {/* Left Cheek Pink Tabby Triangles */}
              <path
                d="M 46 69 L 61 73 L 44 79 Z"
                fill={pinkStripe}
                stroke={strokeColor}
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <path
                d="M 45 84 L 59 88 L 48 95 Z"
                fill={pinkStripe}
                stroke={strokeColor}
                strokeWidth="3"
                strokeLinejoin="round"
              />

              {/* Right Cheek Pink Tabby Triangles */}
              <path
                d="M 174 69 L 159 73 L 176 79 Z"
                fill={pinkStripe}
                stroke={strokeColor}
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <path
                d="M 175 84 L 161 88 L 172 95 Z"
                fill={pinkStripe}
                stroke={strokeColor}
                strokeWidth="3"
                strokeLinejoin="round"
              />

              {/* Cute Curved Eyebrows */}
              <path
                d="M 76 59 Q 82 55 88 58"
                fill="none"
                stroke={strokeColor}
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <path
                d="M 132 58 Q 138 55 144 59"
                fill="none"
                stroke={strokeColor}
                strokeWidth="2.8"
                strokeLinecap="round"
              />

              {/* Animated Kawaii Eyes (Looking Around + Blinking + Twinkling Shines) */}
              <g className="cat-sitting-eyes-look">
                {/* Left Big Glossy Eye */}
                <g className="cat-sitting-eye-left">
                  <ellipse cx="83" cy="82" rx="13.5" ry="12.5" fill={strokeColor} />
                  <circle
                    cx="78.5"
                    cy="77.5"
                    r="4.6"
                    fill="#FFFFFF"
                    className="cat-sitting-sparkle"
                  />
                  <circle cx="88.5" cy="86.5" r="2.1" fill="#FFFFFF" />
                </g>

                {/* Right Big Glossy Eye */}
                <g className="cat-sitting-eye-right">
                  <ellipse cx="137" cy="82" rx="13.5" ry="12.5" fill={strokeColor} />
                  <circle
                    cx="132.5"
                    cy="77.5"
                    r="4.6"
                    fill="#FFFFFF"
                    className="cat-sitting-sparkle"
                  />
                  <circle cx="142.5" cy="86.5" r="2.1" fill="#FFFFFF" />
                </g>
              </g>

              {/* Cute Little Dark Triangle/Heart Nose */}
              <path
                d="M 105.5 88 Q 110 86.5 114.5 88 L 110 94 Z"
                fill={strokeColor}
                stroke={strokeColor}
                strokeWidth="1.5"
                strokeLinejoin="round"
              />

              {/* Cute :3 Mouth */}
              <path
                d="M 101 98 Q 105.5 103.5 110 98.5 Q 114.5 103.5 119 98"
                fill="none"
                stroke={strokeColor}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Left Whiskers */}
              <path
                d="M 59 95 Q 44 95 36 102"
                fill="none"
                stroke={strokeColor}
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <path
                d="M 61 101 Q 49 104 44 113"
                fill="none"
                stroke={strokeColor}
                strokeWidth="2.8"
                strokeLinecap="round"
              />

              {/* Right Whiskers */}
              <path
                d="M 161 95 Q 176 95 184 102"
                fill="none"
                stroke={strokeColor}
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <path
                d="M 159 101 Q 171 104 176 113"
                fill="none"
                stroke={strokeColor}
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            </g>
          </svg>
        </div>

        {/* Loading Title Only (No Percentage or Progress Bar) */}
        <p className="text-base font-bold tracking-tight text-slate-900">
          {label}
        </p>
      </div>
    </div>
  );
}
