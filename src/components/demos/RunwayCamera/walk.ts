import { getBBoxCenterX, getBoundedBBoxCenterX } from './camera'
import { WALK_DEMO_META, WALK_FRAMES, type WalkFrameData } from './runwayData'

const { width, targetWidth } = WALK_DEMO_META

export function walkCenters(reviewed: (frame: WalkFrameData) => boolean) {
  return WALK_FRAMES.map((frame) => {
    const box =
      frame.boxes[reviewed(frame) ? frame.correctedBoxIndex : 0] ?? frame.boxes[0]
    if (!box) return width / 2
    return getBoundedBBoxCenterX(getBBoxCenterX(box.xMin, box.xMax), {
      targetImgWidth: targetWidth,
      originalImgWidth: width,
    })
  })
}
