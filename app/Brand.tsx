export function Brand() {
  return (
    <a className="brand" href="#home" aria-label="AEGIS home">
      <svg viewBox="0 0 60 54" width="43" fill="currentColor">
        <path d="M0 51 30 0 60 51 48 51 30 20 12 51Z M30 32 37 40 30 48 23 40Z" />
      </svg>
      <span>AEGIS</span>
    </a>
  );
}
export function Layers() {
  return (
    <svg
      className="stack"
      viewBox="0 0 610 480"
      role="img"
      aria-label="Input, evidence and verdict"
    >
      <defs>
        <linearGradient id="glass" x2="1" y2=".6">
          <stop stopColor="#1f9293" stopOpacity=".78" />
          <stop offset=".49" stopColor="#0b252f" stopOpacity=".96" />
          <stop offset="1" stopColor="#16616a" stopOpacity=".9" />
        </linearGradient>
        <linearGradient id="edge">
          <stop stopColor="#b4fff8" />
          <stop offset=".3" stopColor="#097775" />
          <stop offset=".54" stopColor="#5dfff2" />
          <stop offset=".85" stopColor="#138881" />
          <stop offset="1" stopColor="#cbffff" />
        </linearGradient>
        <path
          id="slab"
          d="M-197 -6 L-10 -111 Q0 -117 10 -111 L197 -6 Q207 0 197 6 L10 111 Q0 117 -10 111 L-197 6 Q-207 0 -197 -6Z"
        />
        <pattern id="dots" width="17" height="17" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" fill="#65c6c7" opacity=".34" />
        </pattern>
      </defs>
      <rect width="610" height="480" fill="url(#dots)" />
      {["Verdict", "Evidence", "Input"].map((label, i) => (
        <g key={label} transform={"translate(232 " + (344 - i * 110) + ")"}>
          <g className="plate">
            <use
              href="#slab"
              y="9"
              stroke="#10f1cd"
              strokeWidth="3"
              fill="#066561"
              style={{ filter: "drop-shadow(0 8px 10px #00ffce55)" }}
            />
            <use
              href="#slab"
              y="5"
              stroke="url(#edge)"
              strokeWidth="6"
              fill="#164245"
            />
            <use
              href="#slab"
              fill="url(#glass)"
              stroke="url(#edge)"
              strokeWidth="2"
            />
            <g
              transform="matrix(1 .56 -1 .56 0 0)"
              fill="none"
              stroke="#70ffdc"
              strokeWidth="1.4"
            >
              {i === 0 &&
                Array.from({ length: 13 }, (_, j) => (
                  <circle
                    key={j}
                    r={5 + j * 4.8}
                    strokeDasharray="66 6 48 7"
                    transform={"rotate(" + j * 7 + ")"}
                  />
                ))}
              {i === 1 &&
                [-2, -1, 0, 1, 2].map((j) => (
                  <g key={j} transform={"translate(" + j * 27 + " 0)"}>
                    <path d="M-10 97 V25 L10 5 V-45" />
                    <circle cx="10" cy="-48" r="4" />
                  </g>
                ))}
            </g>
            {i === 2 && (
              <path
                d="M-83 20 0 -35 83 20 52 20 0 -14 -52 20Z M-15 16 0 6 15 16 0 26Z"
                fill="#40ffda"
              />
            )}
            <path d="M154 10 h42 l26 -23 h33" fill="none" stroke="#b7d6e4" />
            <circle cx="154" cy="10" r="4" fill="#4fffd9" />
            <text
              x="265"
              y="-8"
              fill="white"
              fontFamily="monospace"
              fontSize="17"
            >
              {label}
            </text>
          </g>
        </g>
      ))}
    </svg>
  );
}
