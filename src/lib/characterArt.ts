/**
 * Character art, by game role id: the files under public/images/characters (copied from WuwaLab v1, text-free) and
 * where each sits. The roster card shows the splash at `center splashY%`; the character page's banner shows the hero
 * render (else the splash) at `heroX% heroY%`, `heroScale%` wide. Positions are v1's (empty ones at v1's defaults).
 * A character with no file shows an empty card until one is added here.
 */
export type CharacterArt = {
  slug: string
  splash: boolean
  hero: boolean
  thumb: boolean
  splashY: number
  heroX: number
  heroY: number
  heroScale: number
}

// prettier-ignore
export const CHARACTER_ART: Readonly<Record<number, CharacterArt>> = {
  1102: { slug: 'sanhua', splash: true, hero: true, thumb: true, splashY: 13, heroX: 102, heroY: 20, heroScale: 60 },
  1103: { slug: 'baizhi', splash: true, hero: true, thumb: true, splashY: 0, heroX: 110, heroY: 29, heroScale: 75 },
  1104: { slug: 'lingyang', splash: true, hero: true, thumb: true, splashY: 0, heroX: 250, heroY: 25, heroScale: 85 },
  1105: { slug: 'zhezhi', splash: true, hero: true, thumb: true, splashY: 29, heroX: 14, heroY: 32, heroScale: 130 },
  1106: { slug: 'youhu', splash: true, hero: true, thumb: true, splashY: 0, heroX: -30, heroY: 30, heroScale: 120 },
  1107: { slug: 'carlotta', splash: true, hero: true, thumb: true, splashY: 49, heroX: 151, heroY: 45, heroScale: 85 },
  1108: { slug: 'hiyuki', splash: true, hero: true, thumb: true, splashY: 100, heroX: 31, heroY: 55, heroScale: 130 },
  1109: { slug: 'lucilla', splash: true, hero: true, thumb: true, splashY: 2, heroX: 55, heroY: 24, heroScale: 130 },
  1110: { slug: 'suisui', splash: true, hero: true, thumb: true, splashY: 30, heroX: 50, heroY: 29, heroScale: 130 },
  1202: { slug: 'chixia', splash: true, hero: true, thumb: true, splashY: 0, heroX: 118, heroY: 12, heroScale: 85 },
  1203: { slug: 'encore', splash: true, hero: true, thumb: true, splashY: 0, heroX: 100, heroY: 39, heroScale: 65 },
  1204: { slug: 'mortefi', splash: true, hero: true, thumb: true, splashY: 12, heroX: 162, heroY: 27, heroScale: 80 },
  1205: { slug: 'changli', splash: true, hero: true, thumb: true, splashY: 19, heroX: -23, heroY: 20, heroScale: 130 },
  1206: { slug: 'brant', splash: true, hero: true, thumb: true, splashY: 30, heroX: -2, heroY: 22, heroScale: 115 },
  1207: { slug: 'lupa', splash: true, hero: true, thumb: true, splashY: 76, heroX: 35, heroY: 54, heroScale: 130 },
  1208: { slug: 'galbrena', splash: true, hero: true, thumb: true, splashY: 61, heroX: -150, heroY: 33, heroScale: 105 },
  1209: { slug: 'mornye', splash: true, hero: true, thumb: true, splashY: 28, heroX: 79, heroY: 25, heroScale: 130 },
  1210: { slug: 'aemeath', splash: true, hero: true, thumb: true, splashY: 27, heroX: 69, heroY: 44, heroScale: 130 },
  1211: { slug: 'denia', splash: true, hero: true, thumb: true, splashY: 29, heroX: 28, heroY: 30, heroScale: 130 },
  1212: { slug: 'jingran', splash: true, hero: false, thumb: true, splashY: 0, heroX: -83, heroY: 26, heroScale: 110 },
  1301: { slug: 'calcharo', splash: true, hero: true, thumb: true, splashY: 63, heroX: 250, heroY: 35, heroScale: 85 },
  1302: { slug: 'yinlin', splash: true, hero: true, thumb: true, splashY: 67, heroX: 250, heroY: 41, heroScale: 90 },
  1303: { slug: 'yuanwu', splash: true, hero: true, thumb: true, splashY: 42, heroX: 122, heroY: 33, heroScale: 85 },
  1304: { slug: 'jinhsi', splash: true, hero: true, thumb: true, splashY: 70, heroX: -149, heroY: 42, heroScale: 110 },
  1305: { slug: 'xiangliyao', splash: true, hero: true, thumb: true, splashY: 20, heroX: 189, heroY: 18, heroScale: 90 },
  1306: { slug: 'augusta', splash: true, hero: true, thumb: true, splashY: 17, heroX: 39, heroY: 31, heroScale: 130 },
  1307: { slug: 'buling', splash: true, hero: true, thumb: true, splashY: 19, heroX: 105, heroY: 30, heroScale: 75 },
  1308: { slug: 'rebecca', splash: true, hero: true, thumb: true, splashY: 63, heroX: 48, heroY: 41, heroScale: 130 },
  1309: { slug: 'roverelectro', splash: true, hero: false, thumb: true, splashY: 34, heroX: 138, heroY: 23, heroScale: 70 },
  1310: { slug: 'roverelectro', splash: true, hero: false, thumb: true, splashY: 34, heroX: 138, heroY: 23, heroScale: 70 },
  1311: { slug: 'hsin', splash: true, hero: true, thumb: true, splashY: 53, heroX: -5, heroY: 48, heroScale: 125 },
  1312: { slug: 'suoming', splash: true, hero: true, thumb: true, splashY: 20, heroX: -10, heroY: 34, heroScale: 120 },
  1402: { slug: 'yangyang', splash: true, hero: true, thumb: true, splashY: 23, heroX: 112, heroY: 24, heroScale: 75 },
  1403: { slug: 'aalto', splash: true, hero: true, thumb: true, splashY: 17, heroX: 175, heroY: 21, heroScale: 85 },
  1404: { slug: 'jiyan', splash: true, hero: true, thumb: true, splashY: 60, heroX: 215, heroY: 29, heroScale: 95 },
  1405: { slug: 'jianxin', splash: true, hero: true, thumb: true, splashY: 10, heroX: 100, heroY: 14, heroScale: 70 },
  1406: { slug: 'roveraero', splash: true, hero: false, thumb: true, splashY: 34, heroX: 138, heroY: 23, heroScale: 70 },
  1407: { slug: 'ciaccona', splash: true, hero: true, thumb: true, splashY: 42, heroX: 23, heroY: 39, heroScale: 130 },
  1408: { slug: 'roveraero', splash: true, hero: false, thumb: true, splashY: 34, heroX: 138, heroY: 23, heroScale: 70 },
  1409: { slug: 'cartethyia', splash: true, hero: true, thumb: true, splashY: 63, heroX: 32, heroY: 35, heroScale: 130 },
  1410: { slug: 'iuno', splash: true, hero: true, thumb: true, splashY: 24, heroX: 60, heroY: 27, heroScale: 130 },
  1411: { slug: 'qiuyuan', splash: true, hero: true, thumb: true, splashY: 24, heroX: 6, heroY: 19, heroScale: 130 },
  1412: { slug: 'sigrika', splash: true, hero: true, thumb: true, splashY: 32, heroX: 43, heroY: 23, heroScale: 130 },
  1413: { slug: 'qingxiao', splash: true, hero: true, thumb: true, splashY: 47, heroX: -78, heroY: 37, heroScale: 110 },
  1501: { slug: 'roverspectro', splash: true, hero: true, thumb: true, splashY: 34, heroX: 138, heroY: 23, heroScale: 70 },
  1502: { slug: 'roverspectro', splash: true, hero: true, thumb: true, splashY: 34, heroX: 138, heroY: 23, heroScale: 70 },
  1503: { slug: 'verina', splash: true, hero: true, thumb: true, splashY: 15, heroX: 132, heroY: 31, heroScale: 75 },
  1504: { slug: 'lumi', splash: true, hero: true, thumb: true, splashY: 20, heroX: 124, heroY: 64, heroScale: 70 },
  1505: { slug: 'shorekeeper', splash: true, hero: true, thumb: true, splashY: 14, heroX: -27, heroY: 21, heroScale: 130 },
  1506: { slug: 'phoebe', splash: true, hero: true, thumb: true, splashY: 49, heroX: 18, heroY: 46, heroScale: 130 },
  1507: { slug: 'zani', splash: true, hero: true, thumb: true, splashY: 53, heroX: -11, heroY: 41, heroScale: 130 },
  1508: { slug: 'chisa', splash: true, hero: true, thumb: true, splashY: 35, heroX: 39, heroY: 21, heroScale: 130 },
  1509: { slug: 'lynae', splash: true, hero: true, thumb: true, splashY: 41, heroX: 33, heroY: 25, heroScale: 130 },
  1510: { slug: 'luukherssen', splash: true, hero: true, thumb: true, splashY: 93, heroX: -150, heroY: 52, heroScale: 105 },
  1511: { slug: 'lucy', splash: true, hero: true, thumb: true, splashY: 30, heroX: 81, heroY: 29, heroScale: 130 },
  1512: { slug: 'lily', splash: true, hero: true, thumb: true, splashY: 83, heroX: 55, heroY: 51, heroScale: 165 },
  1601: { slug: 'taoqi', splash: true, hero: true, thumb: true, splashY: 0, heroX: 250, heroY: 32, heroScale: 85 },
  1602: { slug: 'danjin', splash: true, hero: true, thumb: true, splashY: 22, heroX: 108, heroY: 24, heroScale: 65 },
  1603: { slug: 'camellya', splash: true, hero: true, thumb: true, splashY: 85, heroX: 184, heroY: 77, heroScale: 85 },
  1604: { slug: 'roverhavoc', splash: true, hero: false, thumb: true, splashY: 34, heroX: 138, heroY: 23, heroScale: 70 },
  1605: { slug: 'roverhavoc', splash: true, hero: false, thumb: true, splashY: 34, heroX: 138, heroY: 23, heroScale: 70 },
  1606: { slug: 'roccia', splash: true, hero: true, thumb: true, splashY: 60, heroX: 18, heroY: 37, heroScale: 120 },
  1607: { slug: 'cantarella', splash: true, hero: true, thumb: true, splashY: 74, heroX: 27, heroY: 34, heroScale: 130 },
  1608: { slug: 'phrolova', splash: true, hero: true, thumb: true, splashY: 34, heroX: -5, heroY: 32, heroScale: 130 },
  1610: { slug: 'xuanling', splash: true, hero: true, thumb: true, splashY: 20, heroX: 55, heroY: 31, heroScale: 130 },
}

const ROOT = '/images/characters'

export function splashUrl(art: CharacterArt | undefined): string | null {
  return art?.splash === true ? `${ROOT}/splash/${art.slug}.webp` : null
}

/** The character page's banner: the hero render, else the splash. */
export function bannerUrl(art: CharacterArt | undefined): string | null {
  return art?.hero === true ? `${ROOT}/hero/${art.slug}.webp` : splashUrl(art)
}

export function thumbUrl(art: CharacterArt | undefined): string | null {
  return art?.thumb === true ? `${ROOT}/thumb/${art.slug}.webp` : null
}
