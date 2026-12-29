// 컵 그림(SVG)을 그리고, 그걸 모아 아이콘 폰트(woff)로 만드는 스크립트.
// package.json의 아이콘 목록(contributes.icons)도 여기서 같이 채움.
// 그림을 고쳤을 때만 `npm run font`로 다시 실행하면 됨.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import svg2ttf from "svg2ttf";
import ttf2woff from "ttf2woff";

const LEVELS = 8;
const FIRST_CODE = 0xe000;
const ASCENT = 896;
const DESCENT = 128;

// 16×16 칸 위의 컵 치수. 위가 넓고 아래가 좁은 유리컵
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

/** 콜라가 level만큼 찼을 때의 표면 높이 */
const surfaceY = (level) => FLOOR_Y + ((FULL_Y - FLOOR_Y) * level) / LEVELS;

/** 컵과 콜라를 한 덩어리로 그림. 콜라 위쪽만 비어 있는 모양 */
function cup(level) {
  const surface = surfaceY(level);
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

/** 컵 위로 나와 꺾이는 빨대. 콜라에 잠긴 부분은 그리지 않음 */
function straw(level) {
  const end = surfaceY(level) + 0.2;
  return [
    [9.6, 0],
    [12.5, 0],
    [12.5, 1],
    [10.4, 1],
    [10.4 - 0.16 * (end - 1), end],
    [9.6 - 0.16 * end, end],
  ];
}

/** 네모 거품 */
const drop = (x, y, size) => [
  [x, y],
  [x + size, y],
  [x + size, y + size],
  [x, y + size],
];

/** 콜라 속 거품. 꼭짓점을 거꾸로 돌면 그 자리가 뚫림 */
const hole = (x, y, size) => drop(x, y, size).reverse();

/** 표면 위로 튀는 거품과 콜라 속 거품. a와 b를 번갈아 보여주면 보글거림 */
function bubbles(level, frame) {
  const isA = frame === "a";
  const top = Math.round(surfaceY(level));
  const right = (y) => (y < 6 ? 11 : 10); // 빨대를 피하는 자리
  const shapes = isA
    ? [drop(5, top - 2, 1), drop(right(top - 3), top - 3, 1)]
    : [drop(6, top - 3, 1), drop(right(top - 2), top - 2, 1)];

  // 콜라 속 거품은 좌우로 자리를 바꿈. 작으면 뭉개져서 안 보이니 크게
  if (level >= 2) shapes.push(hole(isA ? 5.5 : 9, top + 1, 1.5));
  if (level >= 4) shapes.push(hole(isA ? 8.5 : 5.5, top + 3, 2));
  if (level >= 6) shapes.push(hole(isA ? 5.5 : 8.5, Math.min(top + 6, 12), 2));
  return shapes;
}

mkdirSync("assets/icons", { recursive: true });

const glyphs = [];
const icons = {};

function addIcon(name, description, code, shapes) {
  // 눈으로 확인할 때 쓰는 SVG
  const path = shapes.map(toPath).join("");
  writeFileSync(
    `assets/icons/${name}.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16"><path d="${path}"/></svg>\n`,
  );

  const hex = code.toString(16).toUpperCase();
  const fontPath = shapes
    .map((points) => toPath(points.map(toFontPoint)))
    .join("");
  glyphs.push(
    `<glyph glyph-name="${name}" unicode="&#x${hex};" d="${fontPath}"/>`,
  );
  icons[`fizz-bar-${name}`] = {
    description,
    default: { fontPath: "./assets/fizz-bar.woff", fontCharacter: `\\${hex}` },
  };
}

// 가만히 있는 컵: 빈 컵(0)부터 가득(8)까지
for (let level = 0; level <= LEVELS; level += 1) {
  addIcon(`cup-${level}`, `콜라 컵 ${level}/${LEVELS}`, FIRST_CODE + level, [
    cup(level),
    straw(level),
  ]);
}

// 거품 나는 컵: 가득 차면 바로 "꺼억"이라 8단계는 필요 없음
for (const [index, frame] of ["a", "b"].entries()) {
  for (let level = 0; level < LEVELS; level += 1) {
    addIcon(
      `cup-${level}-${frame}`,
      `콜라 컵 ${level}/${LEVELS} 거품 ${frame}`,
      FIRST_CODE + 0x10 * (index + 1) + level,
      [cup(level), straw(level), ...bubbles(level, frame)],
    );
  }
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

const manifest = JSON.parse(readFileSync("package.json", "utf8"));
manifest.contributes.icons = icons;
writeFileSync("package.json", `${JSON.stringify(manifest, null, 2)}\n`);

console.log(`아이콘 ${glyphs.length}개 → assets/fizz-bar.woff`);
