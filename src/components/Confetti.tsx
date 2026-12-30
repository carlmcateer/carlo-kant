const colours = ["--board-last-move", "--board-selected", "--board-hint", "--accent"];

/** A short burst over the board only. It never covers text, and it removes nothing from the page when it ends. */
export function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: 32 }, (_, i) => (
        <i
          key={i}
          style={
            {
              left: `${(i * 37) % 100}%`,
              background: `var(${colours[i % colours.length]})`,
              "--delay": `${(i * 53) % 400}ms`,
              "--drift": `${((i * 29) % 80) - 40}px`,
              "--turn": `${((i * 71) % 5) * 180 + 180}deg`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
