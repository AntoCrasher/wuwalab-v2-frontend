/** What a pasted video link resolves to: YouTube and Bilibili embed, anything else is a link to its host. */
export type Video =
  | { kind: 'youtube' | 'bilibili'; embedUrl: string; thumbUrl: string | null }
  | { kind: 'link'; host: string; url: string }

const YOUTUBE_ID = /^[0-9A-Za-z_-]{11}$/

/** Whole seconds from a link's timestamp (90, 90.5, 90s, 1m30s, 1h2m3s); 0 when there is none. */
function seconds(text: string | null): number {
  const plain = /^(\d+)(?:\.\d+)?s?$/.exec(text ?? '')
  if (plain !== null) {
    return Number(plain[1])
  }
  const [, hours, minutes, rest] = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/.exec(text ?? '') ?? []
  return Number(hours ?? 0) * 3600 + Number(minutes ?? 0) * 60 + Number(rest ?? 0)
}

/** The id of a watch, short, Shorts, live or embed address. */
function youtubeId(url: URL, host: string): string | null {
  const [first = '', second = ''] = url.pathname.slice(1).split('/')
  const embedded = ['shorts', 'live', 'embed'].includes(first) ? second : url.searchParams.get('v')
  const id = host === 'youtu.be' ? first : embedded
  return id !== null && YOUTUBE_ID.test(id) ? id : null
}

function youtube(url: URL, host: string): Video | null {
  const id = youtubeId(url, host)
  if (id === null) {
    return null
  }
  const hash = new URLSearchParams(url.hash.slice(1))
  const start = seconds(url.searchParams.get('t') ?? url.searchParams.get('start') ?? hash.get('t'))
  return {
    kind: 'youtube',
    embedUrl: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0${start > 0 ? `&start=${start}` : ''}`,
    thumbUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
  }
}

function bilibili(url: URL): Video | null {
  const id = /\/video\/(BV[0-9A-Za-z]{10})/.exec(url.pathname)?.[1]
  if (id === undefined) {
    return null
  }
  const page = Number(url.searchParams.get('p') ?? '1') || 1
  const progress = Math.floor(Number(url.searchParams.get('start_progress') ?? '0') / 1000) || 0
  const start = seconds(url.searchParams.get('t')) || progress
  return {
    kind: 'bilibili',
    embedUrl: `https://player.bilibili.com/player.html?bvid=${id}&p=${page}&autoplay=0&high_quality=1${start > 0 ? `&t=${start}` : ''}`,
    thumbUrl: null,
  }
}

function embedOf(url: URL, host: string): Video | null {
  if (host === 'youtu.be' || host === 'youtube.com') {
    return youtube(url, host)
  }
  return host === 'bilibili.com' ? bilibili(url) : null
}

/** v1's `resolveVideo`; null: no link, or one that is no web address. */
export function videoOf(text: string | null): Video | null {
  const url = text === null || !URL.canParse(text) ? null : new URL(text)
  if (url === null || !/^https?:$/.test(url.protocol)) {
    return null
  }
  const host = url.hostname.replace(/^(www|m)\./, '')
  return embedOf(url, host) ?? { kind: 'link', host, url: url.href }
}
