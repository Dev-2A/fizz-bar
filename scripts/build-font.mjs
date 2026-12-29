// 컵 그림(SVG)을 그리고, 그걸 모아 아이콘 폰트(woff)로 만드는 스크립트.
// 그림을 고쳤을 때만 `npm run font`로 다시 실행하면 됨.
import { mkdirSync, writeFileSync } from "node:fs";
import svg2ttf from "svg2ttf";
import ttf2woff from "ttf2woff";

const LEVELS = 8;
const FIRST_CODE = 0xe000;
const ASCENT = 896;
const DESCENT = 128;

// 16x16 칸 위의 컵 치수. 위가 넓고 아래가 좁은 유리컵
const RIM_Y = 3;
const BASE_Y = 15;
const RIM_HALF = 5.25;
const BASE_HALF = 3.75;
const CENTER_X = 8;
const WALL = 1;
const FLOOR_Y = BASE_Y - WALL; // 빈 컵의 안쪽 바닥
const FULL_Y = RIM_Y + 1; // 가득 찼을 때의 콜라 높이

/** 높이 y에서 컵 바깥쪽의 반지름 */
const halfWidth = (y) =>
  RIM_HALF + ((BASE_HALF - RIM_HALF) * (y - RIM_Y)) / (BASE_Y - RIM_Y);

/** 꼭짓점 목록을 SVG path로 */
const toPath = (points) =>
  `M${points.map(([x, y]) => `${+x.toFixed(3)} ${+y.toFixed(3)}`).join("L")}Z`;

/** 폰트는 위쪽이 +y라서 뒤집고, 16칸을 1024 단위로 키움 */
const toFontPoint = ([x, y]) => [x * 64, ASCENT - y * 64];

/** 컵과 콜라를 한 덩어리로 그림. 콜라 위쪽만 비어 있는 모양 */
function cup(level) {
  const surface = FLOOR_Y + ((FULL_Y - FLOOR_Y) * level) / LEVELS;
  const inner = (y) => halfWidth(y) - WALL;
  return [
    [CENTER_X - RIM_HALF, RIM_Y],
    [CENTER_X - inner(RIM_Y), RIM_Y],
    [CENTER_X - inner(surface), surface],
    [CENTER_X + inner(surface), surface],
    [CENTER_X + inner(RIM_Y), RIM_Y],
    [CENTER_X + RIM_HALF, RIM_Y],
    [CENTER_X + BASE_HALF, BASE_Y],
    [CENTER_X - BASE_HALF, BASE_Y],
  ];
}

/** 컵 위로 나와 꺾이는 빨대. 아래쪽은 바닥까지 이어짐 */
const straw = [
  [9.6, 0],
  [12.5, 0],
  [12.5, 1],
  [10.4, 1],
  [8.3, FLOOR_Y + 0.2],
  [7.3, FLOOR_Y + 0.2],
];

mkdirSync("assets/icons", { recursive: true });

const glyphs = [];
for (let level = 0; level <= LEVELS; level += 1) {
  const name = `cup-${level}`;
  const shapes = [cup(level), straw];

  // 눈으로 확인할 때 쓰는 SVG
  const path = shapes.map(toPath).join("");
  writeFileSync(
    `assets/icons/${name}.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16"><path d="${path}"/></svg>\n`,
  );

  const fontPath = shapes
    .map((points) => toPath(points.map(toFontPoint)))
    .join("");
  const code = (FIRST_CODE + level).toString(16);
  glyphs.push(
    `<glyph glyph-name="${name}" unicode="&#x${code};" d="${fontPath}"/>`,
  );
}

const svgFont = `<svg xmlns="http://www.w3.org/2000/svg"><defs>
<font id="fizz-bar" horiz-adv-x="1024">
<font-face font-family="fizz-bar" units-per-em="1024" ascent="${ASCENT}" descent="-${DESCENT}"/>
<missing-glyph horiz-adv-x="0"/>
${glyphs.join("\n")}
</font></defs></svg>`;

// ts를 고정해서 그림이 같으면 파일도 똑같이 나오게 함
const ttf = svg2ttf(svgFont, { ts: 0 });
writeFileSync("assets/fizz-bar.woff", ttf2woff(ttf.buffer));
console.log(`아이콘 ${glyphs.length}개 → assets/fizz-bar.woff`);
