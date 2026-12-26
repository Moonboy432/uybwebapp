export function PodiumFlameStyles() {
  return (
    <style>{`
      @keyframes podiumFlame {
        0%, 100% {
          transform: scale(0.9) rotate(-1deg);
          opacity: 0.8;
        }
        25% {
          transform: scale(0.3) rotate(1deg);
          opacity: 1;
        }
        50% {
          transform: scale(0.5) rotate(-1deg);
          opacity: 0.9;
        }
        75% {
          transform: scale(0.8) rotate(1deg);
          opacity: 1;
        }
      }

      @keyframes flameFlicker {
        0%, 100% {
          filter: blur(7px) brightness(1);
        }
        50% {
          filter: blur(10px) brightness(1.4);
        }
      }

      .podium-shell {
        position: relative;
        isolation: isolate;
        border-radius: 0.1rem;
      }

      .podium-shell::before {
        content: "";
        position: absolute;
        inset: -5px;
        border-radius: 0.2rem;
        z-index: -1;
        animation: podiumFlame 2s ease-in-out infinite,
                   flameFlicker 2s ease-in-out infinite;
      }

      .podium-first::before {
        background: linear-gradient(
          135deg, #ffd700, #ff4500, #ffcc00
        );
      }

      .podium-second::before {
        background: linear-gradient(
          135deg, #dd22b1, #64748b, #db15b3
        );
      }

      .podium-third::before {
        background: linear-gradient(
          135deg, #cd7f32, #ff4500, #d97706
        );
      }

      @media (prefers-reduced-motion: reduce) {
        .podium-shell::before {
          animation: none;
        }
      }
    `}</style>
  );
}

export default function PodiumFlame({ rank, children }) {
  const flameClass =
    {
      1: "podium-first",
      2: "podium-second",
      3: "podium-third",
    }[rank] || "";

  return <div className={`podium-shell ${flameClass}`}>{children}</div>;
}
