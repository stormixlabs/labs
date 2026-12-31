/** x runs back to the left, y back to the right and z up. One unit is 100 in the drawing. */
export type Point = [x: number, y: number, z: number];

const project = ([x, y, z]: Point) => [(y - x) * 86.6, -(x + y) * 50 - z * 100] as const;
const n = (value: number) => Number(value.toFixed(1));

/** Builds paths for one drawing and keeps track of how much room they need. */
export function createScene() {
  let [left, top, right, bottom] = [Infinity, Infinity, -Infinity, -Infinity];

  const at = (point: Point) => {
    const [sx, sy] = project(point);
    [left, top, right, bottom] = [Math.min(left, sx), Math.min(top, sy), Math.max(right, sx), Math.max(bottom, sy)];
    return [n(sx), n(sy)] as const;
  };
  const line = (...points: Point[]) => `M${points.map((p) => at(p).join(' ')).join('L')}`;
  const face = (...points: Point[]) => `${line(...points)}Z`;

  return {
    at,
    line,
    face,
    /** The three visible sides of a box, with its nearest corner at x, y, z. */
    box: ([x, y, z]: Point, w: number, d: number, h: number) => ({
      left: face([x, y, z], [x + w, y, z], [x + w, y, z + h], [x, y, z + h]),
      right: face([x, y, z], [x, y + d, z], [x, y + d, z + h], [x, y, z + h]),
      top: face([x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]),
    }),
    /** Lays flat artwork of this size on the ground. Its top left corner goes to the given point. */
    flat: ([x, y, z]: Point, width = 0, height = 0) => {
      at([x, y + width, z]);
      at([x - height, y, z]);
      return `matrix(.866 -.5 .866 .5 ${at([x, y, z]).join(' ')})`;
    },
    /** Stands artwork up, facing right. */
    upright: (point: Point) => `matrix(.866 -.5 0 1 ${at(point).join(' ')})`,
    viewBox: (pad = 6) => [left - pad, top - pad, right - left + pad * 2, bottom - top + pad * 2].map(n).join(' '),
  };
}
