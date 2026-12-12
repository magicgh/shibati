// iPadOS can identify itself as a Mac. Test touch points as well, and
// use the short side of the viewport so rotating a phone cannot opt out.
export function pocketDevice(nav=globalThis.navigator,screen=globalThis){
  const apple=/iPhone|iPad|iPod/i.test(nav?.userAgent??'')||
    (nav?.platform==='MacIntel'&&nav.maxTouchPoints>1)
  return apple||!!(screen.matchMedia?.('(pointer: coarse)').matches&&
    Math.min(screen.innerWidth,screen.innerHeight)<850)
}
