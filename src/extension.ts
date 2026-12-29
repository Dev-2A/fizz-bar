import * as vscode from "vscode";
import { cupLevel, pour, toCharsPerCup } from "./cup";
import { cupsToday, type DailyCups, drinkOne } from "./daily";
import { BURP_TEXT, cupText, type FizzFrame, nextFrame } from "./display";
import { countTypedChars } from "./typing";

const STORAGE_KEY = "dailyCups";
/** 이만큼 쉬면 거품이 멈춤 */
const FIZZ_MS = 500;
/** "꺼억"을 보여주는 시간 */
const BURP_MS = 1200;

export function activate(context: vscode.ExtensionContext): void {
  let settings = readSettings();
  let filled = 0;
  let frame: FizzFrame | undefined;
  let fizzTimer: NodeJS.Timeout | undefined;
  let burpTimer: NodeJS.Timeout | undefined;

  const item = vscode.window.createStatusBarItem(
    "fizzBar.cup",
    vscode.StatusBarAlignment.Right,
    100,
  );
  item.name = "Fizz Bar";

  // 다른 VS Code 창에서 마신 잔도 반영되도록, 기억해 두지 않고 매번 읽음
  const loadCups = (): DailyCups | undefined =>
    context.globalState.get<DailyCups>(STORAGE_KEY);

  const render = (): void => {
    item.text =
      burpTimer === undefined
        ? cupText(
            cupLevel(filled, settings.charsPerCup),
            frame,
            cupsToday(loadCups(), new Date()),
          )
        : BURP_TEXT;
  };

  const stopTimers = (): void => {
    clearTimeout(fizzTimer);
    clearTimeout(burpTimer);
    fizzTimer = undefined;
    burpTimer = undefined;
    frame = undefined;
  };

  const fizz = (): void => {
    frame = nextFrame(frame);
    clearTimeout(fizzTimer);
    fizzTimer = setTimeout(() => {
      frame = undefined;
      render();
    }, FIZZ_MS);
  };

  const burp = (): void => {
    void context.globalState.update(
      STORAGE_KEY,
      drinkOne(loadCups(), new Date()),
    );
    clearTimeout(burpTimer);
    burpTimer = setTimeout(() => {
      burpTimer = undefined;
      render();
    }, BURP_MS);
  };

  const applySettings = (): void => {
    settings = readSettings();
    if (settings.enabled) {
      render();
      item.show();
    } else {
      stopTimers();
      item.hide();
    }
  };

  applySettings();

  context.subscriptions.push(
    item,
    { dispose: stopTimers },
    vscode.workspace.onDidChangeTextDocument((event) => {
      if (!settings.enabled || !isTyping(event)) return;

      const added = countTypedChars(event.contentChanges);
      if (added === 0) return;

      const result = pour(filled, added, settings.charsPerCup);
      filled = result.filled;
      fizz();
      if (result.finished) burp();
      render();
    }),
    // 자정을 넘겼거나 다른 창에서 마셨을 수 있으니, 창으로 돌아오면 다시 그림
    vscode.window.onDidChangeWindowState((state) => {
      if (state.focused) render();
    }),
    vscode.workspace.onDidChangeConfiguration((event) => {
      if (event.affectsConfiguration("fizzBar")) applySettings();
    }),
    vscode.commands.registerCommand("fizzBar.toggle", () =>
      vscode.workspace
        .getConfiguration("fizzBar")
        .update(
          "enabled",
          !settings.enabled,
          vscode.ConfigurationTarget.Global,
        ),
    ),
  );
}

function readSettings(): { enabled: boolean; charsPerCup: number } {
  const config = vscode.workspace.getConfiguration("fizzBar");
  return {
    enabled: config.get("enabled", true),
    charsPerCup: toCharsPerCup(config.get("charsPerCup")),
  };
}

/** 지금 보고 있는 편집기에 직접 친 입력인지 (출력 패널, 실행 취소 등은 제외) */
function isTyping(event: vscode.TextDocumentChangeEvent): boolean {
  if (event.reason !== undefined) return false;
  if (event.document.uri.scheme === "output") return false;
  return event.document === vscode.window.activeTextEditor?.document;
}
