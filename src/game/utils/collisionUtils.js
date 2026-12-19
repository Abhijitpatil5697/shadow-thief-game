// Ground attacks span the full depth of the bridge lane. A connected
// polygon intersects that vertical strip iff its X projection overlaps.
export function overlaps(shadows, x, radius) {
  return shadows.some(
    (points) =>
      points.length &&
      points.some((p) => p.x <= x + radius) &&
      points.some((p) => p.x >= x - radius),
  )
}
