import * as vscode from "vscode";
import { CHARS_PER_CUP, cupLevel, pour } from "./cup";
import { countTypedChars } from "./typing";

export function activate(context: vscode.ExtensionContext): void {
  let filled = 0;

  const item = vscode.window.createStatusBarItem(
    "fizzBar.cup",
    vscode.StatusBarAlignment.Right,
    100,
  );
  item.name = "Fizz Bar";

  const render = (): void => {
    item.text = `$(fizz-bar-cup-${cupLevel(filled, CHARS_PER_CUP)})`;
  };

  render();
  item.show();

  context.subscriptions.push(
    item,
    vscode.workspace.onDidChangeTextDocument((event) => {
      if (!isTyping(event)) return;

      const added = countTypedChars(event.contentChanges);
      if (added === 0) return;

      filled = pour(filled, added, CHARS_PER_CUP);
      render();
    }),
  );
}

/** 지금 보고 있는 편집기에 직접 친 입력인지 (출력 패널, 실행 취소 등은 제외) */
function isTyping(event: vscode.TextDocumentChangeEvent): boolean {
  if (event.reason !== undefined) return false;
  if (event.document.uri.scheme === "output") return false;
  return event.document === vscode.window.activeTextEditor?.document;
}
