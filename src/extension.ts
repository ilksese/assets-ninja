import * as vscode from "vscode";
import { AssetCompletionProvider } from "./assetCompletionProvider";
import { assetScanner } from "./assetScanner";

export function activate(context: vscode.ExtensionContext) {
  console.log('Congratulations, your extension "assets-ninja" is now active!');

  // assetScanner is a singleton, so we don't need to create a new instance.
  // It's already initialized when imported.
  const provider = new AssetCompletionProvider();
  const selector = ["typescript", "typescriptreact", "javascript", "javascriptreact", "vue"];
  const disposableProvider = vscode.languages.registerCompletionItemProvider(
    selector,
    provider,
    ...["png", "svg", "jpg"]
  );

  context.subscriptions.push(disposableProvider, assetScanner);
}

export function deactivate() {}
