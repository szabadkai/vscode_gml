import * as path from "path";
import * as fs from "fs/promises";
import * as vscode from "vscode";
import {
    GMLCompletionProvider,
    GMLHoverProvider,
    GMLDiagnosticsProvider,
} from "./languageFeatures";
import {
    GMS2ProjectManager,
    loadGMS2ProjectCommand,
} from "./projectIntegration";
import {
    GMLWorkspaceProvider,
    registerExistingScriptCommand,
} from "./workspaceProvider";

export function activate(context: vscode.ExtensionContext) {
    // Initialize GMS2 project manager
    const projectManager = new GMS2ProjectManager();
    const workspaceProvider = new GMLWorkspaceProvider(projectManager);

    // Register language features
    const completionProvider = vscode.languages.registerCompletionItemProvider(
        { language: "gml" },
        new GMLCompletionProvider()
    );

    const hoverProvider = vscode.languages.registerHoverProvider(
        { language: "gml" },
        new GMLHoverProvider()
    );

    const diagnosticsProvider = new GMLDiagnosticsProvider();

    // Update diagnostics when documents change
    const changeDocument = vscode.workspace.onDidChangeTextDocument((event) => {
        if (event.document.languageId === "gml") {
            diagnosticsProvider.updateDiagnostics(event.document);
        }
    });

    const openDocument = vscode.workspace.onDidOpenTextDocument((document) => {
        if (document.languageId === "gml") {
            diagnosticsProvider.updateDiagnostics(document);
        }
    });

    // Register commands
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

                // Offer to register the script if we have a project loaded
                if (projectManager.getCurrentProject()) {
                    const registerAction =
                        await vscode.window.showInformationMessage(
                            `Script "${scriptName}" created successfully!\n` +
                                `Would you like to register it as a GMS2 resource?`,
                            "Register Script",
                            "Not Now"
                        );

                    if (registerAction === "Register Script") {
                        await projectManager.registerScriptAsResource(
                            targetPath,
                            scriptName
                        );
                    }
                }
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

    const loadProject = vscode.commands.registerCommand(
        "gml.loadProject",
        loadGMS2ProjectCommand
    );

    const registerScript = vscode.commands.registerCommand(
        "gml.registerScript",
        registerExistingScriptCommand
    );

    // Add all subscriptions
    context.subscriptions.push(
        completionProvider,
        hoverProvider,
        changeDocument,
        openDocument,
        createScript,
        loadProject,
        registerScript,
        projectManager,
        workspaceProvider
    );

    // Clean up diagnostics provider on deactivation
    context.subscriptions.push({
        dispose: () => diagnosticsProvider.dispose(),
    });

    // Export for external access
    context.subscriptions.push({
        dispose: () => {
            // Export the project manager for external access
            (context as any).exports = {
                projectManager,
                workspaceProvider,
            };
        },
    });
}

export function deactivate() {}
