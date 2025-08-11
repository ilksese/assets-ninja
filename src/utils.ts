import * as vscode from "vscode";

export function getAssetsNinjaConfiguration<T>(fieldName?: string): T | undefined {
  const config = vscode.workspace.getConfiguration("assets-ninja");
  if (fieldName) {
    return config.get<T>(fieldName);
  }
  // This case should ideally not be hit if fieldName is always provided when T is expected.
  // However, if it is, returning undefined or throwing an error would be more appropriate
  // than returning the entire config object, given the generic type T.
  // For now, I'll adjust the return type to reflect that it might be undefined.
  return undefined;
}
