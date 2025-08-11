import * as vscode from "vscode";
import { getAssetsNinjaConfiguration } from "./utils";
import { DEFAULT_INCLUDE_DIRECTORIES, DEFAULT_EXCLUDE_DIRECTORIES } from "./config";

class AssetScanner {
  private assets = new Map<string, vscode.Uri[]>();
  private availableExtensions = new Set<string>();
  private watcher: vscode.FileSystemWatcher | undefined;

  constructor() {
    this.scanAssets();
    this.setupWatcher();
    vscode.workspace.onDidChangeConfiguration((e) => {
      if (e.affectsConfiguration("assets-ninja.include") || e.affectsConfiguration("assets-ninja.exclude")) {
        this.scanAssets();
        this.setupWatcher(); // Re-setup watcher with new paths
      }
    });
  }

  private async scanAssets() {
    this.assets.clear();
    this.availableExtensions.clear();
    const includeDirectories =
      (getAssetsNinjaConfiguration<string[]>("include") as string[]) || DEFAULT_INCLUDE_DIRECTORIES;
    const excludeDirectories =
      (getAssetsNinjaConfiguration<string[]>("exclude") as string[]) || DEFAULT_EXCLUDE_DIRECTORIES;

    if (includeDirectories.length === 0) {
      return;
    }
    const includePattern = includeDirectories.length > 1 ? `{${includeDirectories.join(",")}}` : includeDirectories[0];
    const excludePattern =
      excludeDirectories.length > 1 ? `{${excludeDirectories.join(",")}}` : excludeDirectories[0] || null;

    const allFiles = await vscode.workspace.findFiles(includePattern, excludePattern);

    for (const file of allFiles) {
      this.addAsset(file);
    }
  }

  private addAsset(uri: vscode.Uri) {
    const fileName = uri.path.split("/").pop()!;
    const ext = fileName.split(".").pop();
    if (ext) {
      this.availableExtensions.add(ext.toLowerCase());
    }

    const existing = this.assets.get(fileName) || [];
    if (!existing.find((e) => e.fsPath === uri.fsPath)) {
      existing.push(uri);
      this.assets.set(fileName, existing);
    }
  }

  private removeAsset(uri: vscode.Uri) {
    const fileName = uri.path.split("/").pop()!;
    const existing = this.assets.get(fileName) || [];
    const updated = existing.filter((e) => e.fsPath !== uri.fsPath);

    if (updated.length > 0) {
      this.assets.set(fileName, updated);
    } else {
      this.assets.delete(fileName);
      // If no more files with this name, check if we need to remove the extension
      this.rebuildExtensions();
    }
  }

  private async rebuildExtensions() {
    this.availableExtensions.clear();
    const includeDirectories =
      (getAssetsNinjaConfiguration<string[]>("include") as string[]) || DEFAULT_INCLUDE_DIRECTORIES;
    const excludeDirectories =
      (getAssetsNinjaConfiguration<string[]>("exclude") as string[]) || DEFAULT_EXCLUDE_DIRECTORIES;

    if (includeDirectories.length === 0) {
      return;
    }
    const includePattern = includeDirectories.length > 1 ? `{${includeDirectories.join(",")}}` : includeDirectories[0];
    const excludePattern =
      excludeDirectories.length > 1 ? `{${excludeDirectories.join(",")}}` : excludeDirectories[0] || null;

    const allFiles = await vscode.workspace.findFiles(includePattern, excludePattern);

    for (const file of allFiles) {
      const ext = file.path.split(".").pop();
      if (ext) {
        this.availableExtensions.add(ext.toLowerCase());
      }
    }
  }

  private setupWatcher() {
    if (this.watcher) {
      this.watcher.dispose();
    }

    const includeDirectories =
      (getAssetsNinjaConfiguration<string[]>("include") as string[]) || DEFAULT_INCLUDE_DIRECTORIES;
    if (includeDirectories.length === 0) {
      return;
    }
    const combinedPattern = includeDirectories.length > 1 ? `{${includeDirectories.join(",")}}` : includeDirectories[0];

    this.watcher = vscode.workspace.createFileSystemWatcher(combinedPattern);
    this.watcher.onDidCreate((uri) => this.addAsset(uri));
    this.watcher.onDidDelete((uri) => this.removeAsset(uri));
    this.watcher.onDidChange((uri) => this.addAsset(uri));
  }

  public getAssets(): Map<string, vscode.Uri[]> {
    return this.assets;
  }

  public getAvailableExtensions(): Set<string> {
    return this.availableExtensions;
  }

  public dispose() {
    this.watcher?.dispose();
  }
}

export const assetScanner = new AssetScanner();
