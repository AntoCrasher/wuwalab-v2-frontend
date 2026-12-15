/**
 * The video site's own player (`videoOf`'s address, never a pasted one). No sandbox: YouTube does not play inside one,
 * so `.oxlintrc.json` lets this file alone go without.
 */
export function VideoPlayer({ src }: { src: string }) {
  return (
    <div className="rot-video-frame">
      <iframe
        src={src}
        aria-label="Rotation video"
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        referrerPolicy="strict-origin-when-cross-origin"
      />
    </div>
  )
}
