/**
 * Optional footage behind a page's signature section.
 *
 * Both signature sections — the Enterprise AI agent console and the Pharma
 * response workspace — stand on their own with no video at all. That is the
 * default and the committed state. If footage is supplied later, fill in an
 * entry and it plays behind the UI, scrubbed by the same scroll that drives
 * the animation, with the panels sitting on top.
 *
 * To add one:
 *   1. Put the clip through scripts/media/cinematic.sh, which strips any
 *      generator watermark and re-encodes with a 6-frame GOP. Scrubbing a
 *      file with a normal ~2s keyframe interval feels like treacle, because
 *      every seek has to decode a long run of P-frames.
 *   2. Drop the outputs in public/media/<page>/ and fill in the entry below.
 *   3. Nothing else changes. A null entry renders no video layer at all, so a
 *      missing file can never leave a black rectangle on the page.
 *
 * What the footage has to do, whatever it shows:
 *   - stay dark and even. The UI sits on top, and a blown-out frame turns
 *     white panel text into nothing.
 *   - hold still. Slow drift only; a hard cut mid-scroll reads as a glitch
 *     when the viewer is the one controlling the playhead.
 *   - leave the middle alone. The console and the document both occupy the
 *     centre, so anything that matters belongs at the edges.
 */
export type SignatureVideo = {
  /** 1280-wide H.264, short GOP. */
  src: string;
  /** 854-wide for phones. */
  srcMobile: string;
  /** Shown until the video can play, and on low-power devices. */
  poster: string;
  /** Described for screen readers, since it carries no text of its own. */
  alt: string;
} | null;

export const signatureVideo: Record<
  "enterpriseAi" | "pharma" | "sovereign" | "company",
  SignatureVideo
> = {
  enterpriseAi: {
    src: "/media/enterprise-ai/cine-1280.mp4",
    srcMobile: "/media/enterprise-ai/cine-854.mp4",
    poster: "/media/enterprise-ai/cine-poster.webp",
    alt: "An empty boardroom at night, city lights beyond the windows, the camera drifting slowly across it."
  },
  pharma: {
    src: "/media/pharma/cine-1280.mp4",
    srcMobile: "/media/pharma/cine-854.mp4",
    poster: "/media/pharma/cine-poster.webp",
    alt: "Stacks of printed records on a dark desk, archive boxes behind them, the camera pushing slowly past."
  },
  sovereign: {
    src: "/media/sovereign/cine-1280.mp4",
    srcMobile: "/media/sovereign/cine-854.mp4",
    poster: "/media/sovereign/cine-poster.webp",
    alt: "A cold aisle between two rows of dark server racks, status lights receding into the distance."
  },
  company: {
    src: "/media/company/cine-1280.mp4",
    srcMobile: "/media/company/cine-854.mp4",
    poster: "/media/company/cine-poster.webp",
    alt: "A notebook of handwritten diagrams on a dark desk under a single lamp, the camera moving slowly across it."
  }
};
