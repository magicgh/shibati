// No. 24 before the works, north elevation in Yang Yu's project account.
// https://bbs.co188.com/thread-10244015-1-1.html
// https://fd.co188.com/group1/M00/10/03/rBBhIGGtp3OAWT2KAAKpFJDFNVM91.jpeg
// The first and third sill lines meet the two wall edges at these four
// image points in the 1080 x 810 record. The coordinates below are fractions
// of the photographed elevation. The photograph gives no surveyed length.
// (84,638) -> (0,0)   (952,650) -> (1,0)
// (118,324) -> (0,2)  (915,248) -> (1,2)
const jambs=[
  [[.117,.216],[.343,.435],[.550,.649],[.754,.859]],
  [[.119,.218],[.334,.434],[.549,.650],[.754,.855]],
  [[.099,.214],[.323,.430],[.547,.647],[.751,.854]],
  [[.114,.210],[.333,.432],null,[.785,.886]]
]
// The third upper opening is behind the tree. This is the existing mesh's
// width (ab1159d), carried forward unchanged, outside the image data.
export const legacyUpperWidth=1.4307494
const heights=[[0,.527],[.974,1.505],[1.991,2.503],[2.901,3.45]]
const sillLine=units=>.904+units*2.78
export function northRow(span,level){
  const [bottom,top]=heights[level]
  return {sill:sillLine(bottom),head:sillLine(top),
    cells:jambs[level].map(pair=>pair&&({x:(pair[0]+pair[1]-1)*span*.5,w:(pair[1]-pair[0])*span}))}
}
// Bottom-up. The second floor has two sheet-metal rain shelters and
// fabric pinned in the far-left bay. There is no awning at the eaves.
export const shades=[
  ['stripe',null,null,null],
  ['tin',null,'tin',null],
  ['tin','stripe','stripe','tin'],
  [null,null,null,null]
]
export const courseHeights=[.162,.58,.669,1.52,1.66,2.035,2.53,2.62].map(sillLine)
