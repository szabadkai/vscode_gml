import * as path from "path";
import * as fs from "fs/promises";
import * as vscode from "vscode";
import { GMLCompletionProvider, GMLHoverProvider, GMLDiagnosticsProvider } from "./languageFeatures";

export function activate(context: vscode.ExtensionContext) {
    const createScript = vscode.commands.registerCommand(
        "gml.createScript",
        async () => {
            const workspaceFolders = vscode.workspace.workspaceFolders;
            if (!workspaceFolders || workspaceFolders.length === 0) {
                void vscode.window.showErrorMessage(
                    "Open a folder to create a GML script."
                );
                return;
            }

            const scriptName = await vscode.window.showInputBox({
                title: "Create GML Script",
                prompt: "Enter script name (without extension)",
                validateInput: (val) =>
                    /^[A-Za-z_][A-Za-z0-9_]*$/.test(val)
                        ? undefined
                        : "Use letters, numbers, underscores; must not start with a number.",
            });
            if (!scriptName) return;

            const folder = await vscode.window.showWorkspaceFolderPick({
                placeHolder: "Select target workspace folder",
            });
            if (!folder) return;

            const relDir = await vscode.window.showInputBox({
                title: "Relative directory",
                value: "scripts",
                prompt: "Optional relative directory to place the script under the selected folder",
            });

            const targetDir = path.join(folder.uri.fsPath, relDir || "");
            const targetPath = path.join(targetDir, `${scriptName}.gml`);
            try {
                await fs.mkdir(targetDir, { recursive: true });
                const initial = `/// @function ${scriptName}\n/// @desc TODO: describe function\n/// @param {any} arg0\nfunction ${scriptName}(arg0) {\n    // TODO: implement\n}\n`;
                await fs.writeFile(targetPath, initial, { flag: "wx" });
                const doc = await vscode.workspace.openTextDocument(
                    vscode.Uri.file(targetPath)
                );
                await vscode.window.showTextDocument(doc);
            } catch (err: any) {
                if (err && err.code === "EEXIST") {
                    void vscode.window.showErrorMessage(
                        "File already exists: " + targetPath
                    );
                } else {
                    void vscode.window.showErrorMessage(
                        "Failed to create script: " +
                            (err?.message || String(err))
                    );
                }
            }
        }
    );

    context.subscriptions.push(createScript);
}

export function deactivate() {}
