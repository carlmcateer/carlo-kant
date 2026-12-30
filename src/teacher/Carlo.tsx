import type { ReactNode } from "react";
import { blink, body, faces, talk, toPaths, type Mood } from "./sprite";

const draw = (paths: { ink: string; d: string }[]) => paths.map(({ ink, d }) => <path key={ink} d={d} fill={ink} />);
const eyelids = draw(toPaths(blink));
const talking = draw(toPaths(talk));

/** The portrait alone. It adds nothing that the words do not say, so screen readers skip it. */
export function Portrait({ mood }: { mood: Mood }) {
  const face = faces[mood];
  return (
    <svg className="portrait" viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true">
      {draw(body)}
      <g className={mood === "happy" ? undefined : "eyes"}>{draw(toPaths(face.eyes))}</g>
      {mood !== "happy" && <g className="eyelids">{eyelids}</g>}
      {draw(toPaths(face.mouth))}
      <g className="talking">{talking}</g>
    </svg>
  );
}

type Props = {
  mood?: Mood;
  /** Changes with every new thing he says, so that he reacts to it. */
  says: string | number;
  className?: string;
  children: ReactNode;
};

/** Carlo Kant and his speech bubble. All teaching text in the app goes through here. */
export function Carlo({ mood = "calm", says, className = "", children }: Props) {
  return (
    <div className={`carlo ${className}`}>
      <Portrait key={`face ${says}`} mood={mood} />
      <div className="bubble" aria-live="polite">
        <div key={says} className="words">
          {children}
        </div>
      </div>
    </div>
  );
}
