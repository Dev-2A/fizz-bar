import * as vscode from "vscode";
import { countTypedChars } from "./typing";

export function activate(context: vscode.ExtensionContext): void {
  let typed = 0;

  const item = vscode.window.createStatusBarItem(
    "fizzBar.cup",
    vscode.StatusBarAlignment.Right,
    100,
  );
  item.name = "Fizz Bar";

  const render = (): void => {
    item.text = `🥤 ${typed}자`;
  };

  render();
  item.show();

  context.subscriptions.push(
    item,
    vscode.workspace.onDidChangeTextDocument((event) => {
      if (!isTyping(event)) return;

      const added = countTypedChars(event.contentChanges);
      if (added === 0) return;

      typed += added;
      render();
    }),
  );
}

/** 지금 보고 있는 편집기에 직접 친 입력인지 (출력 패널, 실행 취소 등은 제외) */
function isTyping(event: vscode.TextDocumentChangeEvent): boolean {
  if (event.reason !== undefined) return false;
  if (event.document.uri.scheme == "output") return false;
  return event.document === vscode.window.activeTextEditor?.document;
}
