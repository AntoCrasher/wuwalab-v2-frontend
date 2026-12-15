import { useState } from 'react'
import { videoOf, type Video } from '@/lib/video'
import { VideoPlayer } from './VideoPlayer'
import './videoBlock.css'

/** The 16:9 frame: the host's cover, its player once pressed. */
function Player({ video }: { video: Exclude<Video, { kind: 'link' }> }) {
  const [playing, setPlaying] = useState(false)
  if (playing) {
    return <VideoPlayer src={video.embedUrl} />
  }
  return (
    <button
      type="button"
      className="rot-video-frame"
      aria-label="Play video"
      onClick={() => setPlaying(true)}
    >
      {video.thumbUrl !== null && <img src={video.thumbUrl} alt="" loading="lazy" />}
      <span className="rot-video-play" aria-hidden="true">
        ▶
      </span>
      {video.kind === 'bilibili' && <span className="rot-video-host">Bilibili</span>}
    </button>
  )
}

/** v1's VideoBlock: nothing but a cover loads from the host until it is pressed; no video, no block. */
export function VideoBlock({ url }: { url: string | null }) {
  const video = videoOf(url)
  if (video === null) {
    return null
  }
  return (
    <section className="rot-video">
      <h3 className="sim-chart-title">Video</h3>
      {video.kind === 'link' ? (
        <a className="rot-video-link" href={video.url} target="_blank" rel="noopener noreferrer">
          Watch on {video.host} ↗
        </a>
      ) : (
        <Player video={video} />
      )}
    </section>
  )
}
