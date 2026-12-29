# 🥤 Fizz Bar

타이핑하면 VS Code 상태 표시줄의 콜라 컵이 차오르는 확장이에요. 그게 다예요.

![타이핑하면 컵이 차오르고, 다 차면 꺼억 하고 비워지는 모습](assets/preview.gif)

## 하는 일

- 타이핑하면 컵이 8단계로 차올라요
- 치는 동안 거품이 보글거리고, 0.5초 쉬면 멈춰요
- 다 차면 잠깐 "꺼억" 하고 빈 컵으로 돌아가요
- 컵 옆 숫자는 오늘 마신 잔 수예요. 날짜가 바뀌면 0부터 다시 세요

붙여넣기나 자동완성은 한 번에 최대 10자까지만 세요. 지우기와 실행 취소는 세지 않아요.

## 설치

[Releases](https://github.com/Dev-2A/fizz-bar/releases)에서 `.vsix` 파일을 받은 다음 실행해 주세요. VS Code 1.100 이상이 필요해요.

```bat
code --install-extension fizz-bar-0.1.0.vsix
```

## 명령과 설정

명령 팔레트(`Ctrl+Shift+P`)에서 **Fizz Bar: 콜라 컵 켜기/끄기**를 쓸 수 있어요.

| 설정 | 기본값 | 설명 |
| --- | --- | --- |
| `fizzBar.enabled` | `true` | 콜라 컵 보이기. 끄면 글자 수도 세지 않아요 |
| `fizzBar.charsPerCup` | `200` | 한 잔을 채우는 데 필요한 글자 수 (20~10000) |

## 개인정보

글자 수만 세요. 코드 내용은 저장하지도, 어디로 보내지도 않아요. 저장하는 건 날짜와 그날 마신 잔 수뿐이에요.

## 개발

```bat
npm install
npm run check
```

VS Code에서 `F5`를 누르면 확장이 켜진 새 창이 떠요.

| 명령 | 하는 일 |
| --- | --- |
| `npm run check` | 타입 검사, 린트, 테스트, 빌드 |
| `npm run font` | 컵 그림을 다시 그려 아이콘 폰트 만들기 |
| `npm run package` | `.vsix` 파일 만들기 |

컵은 `scripts/build-font.mjs`에서 직접 그린 그림이에요.

## 고마운 확장

[Bongo Cat](https://github.com/kitgore/BongoCat)을 좋아해서 만들었어요. 아이콘 폰트로 상태 표시줄에 그림을 띄우는 방식도 여기서 배웠어요.

## 라이선스

[MIT](LICENSE)
