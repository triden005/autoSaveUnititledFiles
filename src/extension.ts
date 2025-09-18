import * as vscode from "vscode";
import { randomUUID } from "crypto";
import * as fs from "fs";
import * as path from "path";
export function deactivate() {}

export function activate(context: vscode.ExtensionContext) {
  const saveUnsaved = vscode.commands.registerCommand(
    "autoSaveUnititledFiles.saveUntitledFiles",
    async () => {
      const workspaceFolder = getWorkspaceFolder();
      if (!workspaceFolder) {
        return;
      }

      for (const doc of vscode.workspace.textDocuments) {
        if (doc.isUntitled && doc.isDirty) {
          const randomName = `${randomUUID()}.txt`;
          const savePath = path.join(workspaceFolder, randomName);
          fs.writeFileSync(savePath, doc.getText(), "utf8");
          vscode.window.showInformationMessage(
            `Saved untitled buffer as ${savePath}`
          );

          await vscode.window.showTextDocument(doc);
          await vscode.commands.executeCommand(
            "workbench.action.revertAndCloseActiveEditor"
          );
        }
      }
    }
  );


  const listUnsaved = vscode.commands.registerCommand(
    "autoSaveUnititledFiles.listUnsavedFiles",
    () => {
      const workspaceFolder = getWorkspaceFolder();
      if (!workspaceFolder) {
        return;
      }

      // there are unpersisted changes and file is never saved.
      const unsaved = vscode.workspace.textDocuments.filter(
        (d) => d.isDirty && d.isUntitled
      );
      if (unsaved.length === 0) {
        vscode.window.showInformationMessage("No unsaved files.");
      } else {
        vscode.window.showInformationMessage(
          `Number of unsaved files: ${unsaved.length} `
        );
      }
    }
  );

  context.subscriptions.push(saveUnsaved, listUnsaved);
}

function getWorkspaceFolder(): string | null {
    const config = vscode.workspace.getConfiguration("autosave");
    const workspaceFolder = config.get<string>("path");
    if (!workspaceFolder) {
      vscode.window.showErrorMessage(
        "Please set the 'autosave.path' configuration to a valid directory."
      );
      return null;
    }
    if (
      !fs.existsSync(workspaceFolder) ||
      !fs.lstatSync(workspaceFolder).isDirectory()
    ) {
      vscode.window.showErrorMessage(
        "The path set in 'autosave.path' is not a valid directory."
      );
    }
    return workspaceFolder;
  }