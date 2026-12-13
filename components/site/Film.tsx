import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { FilmWindow } from "@/components/fx/FilmWindow";
import { signatureVideo, type SignatureVideo } from "@/content/media";

type Clip = { src: string; srcMobile?: string; poster: string; alt: string };
import { mennie } from "@/content/company";

/**
 * Films that play as the page scrolls, each inside a glass window.
 * A film is told in chapters; here every chapter becomes a caption that
 * arrives as the scroll reaches it.
 */
export type Chapter =
  | { kind: "statement"; at: [number, number]; text: string; sub?: string }
  | { kind: "beats"; at: [number, number]; beats: { label: string; text: string }[] }
  | { kind: "marked"; at: [number, number]; label: string; parts: { text: string; mark?: boolean }[]; note?: string };

const toCaptions = (chapters: Chapter[]) =>
  chapters.flatMap((c) => {
    if (c.kind === "statement") return [{ label: c.text, text: c.sub ?? "" }];
    if (c.kind === "beats") return c.beats.map((b) => ({ label: b.label, text: b.text }));
    return [{ label: c.label, text: c.parts.map((p) => p.text).join("") + (c.note ? ` ${c.note}` : "") }];
  });

export function FilmSection({
  id,
  video,
  chapters,
  label,
  caption,
  accent,
  children,
}: {
  id?: string;
  video: SignatureVideo;
  chapters: Chapter[];
  label: string;
  caption?: string;
  accent?: string;
  children?: ReactNode;
}) {
  if (!video) return null;
  return (
    <div id={id} aria-label={label} role="group" style={accent ? ({ "--acc": accent } as CSSProperties) : undefined}>
      <FilmWindow src={video.src} srcMobile={video.srcMobile} poster={video.poster} alt={video.alt} captions={toCaptions(chapters)}>
        {children ?? (caption ? <p className="mono film__note">{caption}</p> : null)}
      </FilmWindow>
    </div>
  );
}

export const MENNIE_FILM: Clip = {
  src: "/media/mennie/cine-1280.mp4",
  srcMobile: "/media/mennie/cine-854.mp4",
  poster: "/media/mennie/cine-poster.webp",
  alt: "MENNIE, a humanoid assistant, seen from behind, looking out over a city at dawn.",
};

export function MennieFilm() {
  return (
    <div style={{ "--acc": "var(--sky)" } as CSSProperties}>
      <FilmWindow {...MENNIE_FILM} captions={mennie.hudSteps.map((s) => ({ label: s.meaning, text: s.tag }))}>
        <p className="eyebrow">MENNIE · launching soon</p>
        <h2 className="h-md">{mennie.summary}</h2>
      </FilmWindow>
    </div>
  );
}

export const PHOTONICS_FILM: Clip = {
  src: "/media/photonics/cine-1280.mp4",
  srcMobile: "/media/photonics/cine-854.mp4",
  poster: "/media/photonics/poster.webp",
  alt: "An optical transceiver module, opening to show the light path inside.",
};

export function PhotonicsFilm() {
  return (
    <div style={{ "--acc": "var(--amber)" } as CSSProperties}>
      <FilmWindow
        {...PHOTONICS_FILM}
        captions={[
          { label: "Copper", text: "DAC and AEC inside the rack" },
          { label: "Optics", text: "800G today, 1.6T next" },
          { label: "Ethernet and InfiniBand", text: "one interconnect layer for AI clusters" },
        ]}
      >
        <p className="eyebrow">Photonics · interconnect</p>
        <h2 className="h-md">The link between GPUs is where an AI cluster is won or lost.</h2>
      </FilmWindow>
    </div>
  );
}

export function OriginFilm() {
  const v = signatureVideo.company;
  if (!v) return null;
  return (
    <FilmWindow src={v.src} srcMobile={v.srcMobile} poster={v.poster} alt={v.alt} captions={[]}>
      <p className="eyebrow">Origin</p>
      <h2 className="h-md">It began in 2023 as a question, not a company.</h2>
      <Link href="/start-a-project" className="line__more">
        Work with us <span aria-hidden="true">→</span>
      </Link>
    </FilmWindow>
  );
}
