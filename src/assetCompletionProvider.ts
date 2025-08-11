import * as vscode from "vscode";
import { assetScanner } from "./assetScanner";

export class AssetCompletionProvider implements vscode.CompletionItemProvider {
  provideCompletionItems(
    document: vscode.TextDocument,
    position: vscode.Position,
    token: vscode.CancellationToken,
    context: vscode.CompletionContext
  ): vscode.ProviderResult<vscode.CompletionItem[] | vscode.CompletionList> {
    const linePrefix = document.lineAt(position).text.substr(0, position.character);
    const lowerLinePrefix = linePrefix.toLowerCase();
    const availableExtensions = assetScanner.getAvailableExtensions();

    let triggerExt = Array.from(availableExtensions).find((ext) => lowerLinePrefix.endsWith(ext));

    if (!triggerExt) {
      return [];
    }

    const assets = assetScanner.getAssets();
    const completions: vscode.CompletionItem[] = [];

    for (const [fileName, uris] of assets.entries()) {
      const lowerFileName = fileName.toLowerCase();
      if (!lowerFileName.endsWith(`.${triggerExt}`)) {
        continue;
      }

      for (const uri of uris) {
        const ext = fileName.split(".").pop()!;
        const name = fileName
          .replace(/\.[^/.]+$/, "")
          .replace(/[^a-zA-Z0-9]/g, " ")
          .replace(/(?:^\w|[A-Z]|\b\w)/g, (word) => word.toUpperCase())
          .replace(/\s+/g, "");
        const componentName = `${ext.charAt(0).toUpperCase() + ext.slice(1)}${name}`;

        const completion = new vscode.CompletionItem(componentName, vscode.CompletionItemKind.File);
        completion.detail = uri.fsPath;
        completion.documentation = `Preview for ${fileName}`;

        const workspaceFolder = vscode.workspace.getWorkspaceFolder(uri);
        if (!workspaceFolder) {
          continue;
        }
        const relativePath = uri.fsPath.substring(workspaceFolder.uri.fsPath.length).replace(/\\/g, "/");
        const importPath = `@${relativePath}`;
        const importStatement = `import ${componentName} from '${importPath}';\n`;

        completion.insertText = new vscode.SnippetString(`<${componentName} />$0`);

        completion.additionalTextEdits = [vscode.TextEdit.insert(new vscode.Position(0, 0), importStatement)];

        completions.push(completion);
      }
    }

    return completions;
  }

  async resolveCompletionItem?(
    item: vscode.CompletionItem,
    token: vscode.CancellationToken
  ): Promise<vscode.CompletionItem> {
    if (item.detail) {
      const uri = vscode.Uri.file(item.detail);
      const markdownString = new vscode.MarkdownString();
      markdownString.isTrusted = true;
      markdownString.supportHtml = true;
      const commandUri = encodeURIComponent(JSON.stringify(uri));

      try {
        const stats = await vscode.workspace.fs.stat(uri);
        if (stats.size > 512 * 1024) {
          // 512KB limit
          markdownString.appendMarkdown(`File too large to preview (> 512KB).`);
          markdownString.appendMarkdown(`\n\n**Path:** [${uri.fsPath}](command:vscode.open?${commandUri})`);
          item.documentation = markdownString;
          return item;
        }

        const fileContent = await vscode.workspace.fs.readFile(uri);
        const base64 = Buffer.from(fileContent).toString("base64");
        const fileExtension = uri.path.split(".").pop()?.toLowerCase();

        let mimeType = "";
        switch (fileExtension) {
          case "svg":
            mimeType = "image/svg+xml";
            break;
          case "png":
            mimeType = "image/png";
            break;
          case "jpg":
          case "jpeg":
            mimeType = "image/jpeg";
            break;
          case "gif":
            mimeType = "image/gif";
            break;
          default:
            markdownString.appendMarkdown(`**Path:** [${uri.fsPath}](command:vscode.open?${commandUri})`);
            item.documentation = markdownString;
            return item;
        }

        markdownString.appendMarkdown(`<img src="data:${mimeType};base64,${base64}" width="300" />`);
        markdownString.appendMarkdown(`\n\n**Path:** [${uri.fsPath}](command:vscode.open?${commandUri})`);
        item.documentation = markdownString;
      } catch (error) {
        markdownString.appendMarkdown(`**Path:** [${uri.fsPath}](command:vscode.open?${commandUri})`);
        item.documentation = markdownString;
      }
    }
    return item;
  }
}
