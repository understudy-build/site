import { geoArea, geoEqualEarth, geoGraticule, geoOrthographic, geoPath } from 'd3-geo'

export const radius = 65
export const latitude = 18

// Reverse the world sheet's Equal Earth projection. Each ring starts at an
// absolute point (M) followed by relative line segments (l) and a close (z).
function continents(outline: string) {
  const sheet = geoEqualEarth().scale(184.73).translate([500, 243.36])
  const coordinates = outline
    .slice(1, -1)
    .split('zM')
    .map((ring) => {
      const steps = ring.split(/[ l]/).map(Number)
      const points = []
      let x = 0
      let y = 0
      for (let i = 0; i < steps.length; i += 2) {
        x += steps[i]
        y += steps[i + 1]
        points.push(sheet.invert!([x, y])!)
      }
      points.push(points[0])
      // A counterclockwise ring would fill the rest of the sphere in D3.
      if (geoArea({ type: 'Polygon', coordinates: [points] }) > 2 * Math.PI)
        points.reverse()
      return [points]
    })
  return { type: 'MultiPolygon' as const, coordinates }
}

export function globe(outline: string) {
  const land = continents(outline)
  const projection = geoOrthographic().translate([0, 0]).scale(radius)
  const path = geoPath(projection).digits(1)
  const grid = geoGraticule().step([30, 30]).precision(8)()
  return (turns: number) => {
    projection.rotate([360 * turns + 8, -latitude])
    return { land: path(land) ?? '', grid: path(grid) ?? '' }
  }
}
