import { useEffect, useSyncExternalStore } from "react";
import { Bar } from "./components/Bar";
import { Carlo } from "./teacher/Carlo";
import { findLine, openings } from "./data";
import { lineStatus } from "./progress/progress";
import { useCanSave, useProgress } from "./progress/store";
import { Home } from "./screens/Home";
import { OpeningScreen } from "./screens/OpeningScreen";
import { Review } from "./screens/Review";
import { Settings } from "./screens/Settings";
import { Trainer } from "./screens/Trainer";
import { Why } from "./screens/Why";

// Screens live in the part of the address after #, so a refresh works on a static host.
function subscribe(listener: () => void) {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
}
const getHash = () => window.location.hash;

export function App() {
  const hash = useSyncExternalStore(subscribe, getHash);
  const canSave = useCanSave();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [hash]);

  return (
    <>
      {!canSave && <p className="banner">This browser is not saving your progress. Private browsing may be on.</p>}
      <Screen hash={hash} />
    </>
  );
}

function Screen({ hash }: { hash: string }) {
  const progress = useProgress();
  const [name, id = "", option] = hash.replace(/^#\/?/, "").split("/");

  if (name === "review") return <Review />;
  if (name === "why") return <Why />;
  if (name === "settings") return <Settings />;
  if (name === "opening") {
    const opening = openings.find((o) => o.id === id);
    if (opening) return <OpeningScreen opening={opening} />;
  }
  if (name === "line") {
    const found = findLine(id);
    if (found) {
      const { opening, line } = found;
      if (lineStatus(progress, opening, line) !== "locked") {
        return <Trainer key={hash} opening={opening} line={line} fromStart={option === "start"} />;
      }
      return (
        <main className="page">
          <Bar back={`#/opening/${opening.id}`} backLabel={opening.name} title={line.name} />
          <Carlo className="big" says={line.id}>
            <p>Not yet. Learn the {opening.lines[0]!.name} first, or unlock all lines in Settings.</p>
          </Carlo>
        </main>
      );
    }
  }
  return <Home />;
}
