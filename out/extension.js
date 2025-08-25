"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const path = __importStar(require("path"));
const fs = __importStar(require("fs/promises"));
const vscode = __importStar(require("vscode"));
const languageFeatures_1 = require("./languageFeatures");
const projectIntegration_1 = require("./projectIntegration");
const workspaceProvider_1 = require("./workspaceProvider");
function activate(context) {
    // Initialize GMS2 project manager
    const projectManager = new projectIntegration_1.GMS2ProjectManager();
    const workspaceProvider = new workspaceProvider_1.GMLWorkspaceProvider(projectManager);
    // Register language features
    const completionProvider = vscode.languages.registerCompletionItemProvider({ language: "gml" }, new languageFeatures_1.GMLCompletionProvider());
    const hoverProvider = vscode.languages.registerHoverProvider({ language: "gml" }, new languageFeatures_1.GMLHoverProvider());
    const diagnosticsProvider = new languageFeatures_1.GMLDiagnosticsProvider();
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
    const createScript = vscode.commands.registerCommand("gml.createScript", async () => {
        const workspaceFolders = vscode.workspace.workspaceFolders;
        if (!workspaceFolders || workspaceFolders.length === 0) {
            void vscode.window.showErrorMessage("Open a folder to create a GML script.");
            return;
        }
        const scriptName = await vscode.window.showInputBox({
            title: "Create GML Script",
            prompt: "Enter script name (without extension)",
            validateInput: (val) => /^[A-Za-z_][A-Za-z0-9_]*$/.test(val)
                ? undefined
                : "Use letters, numbers, underscores; must not start with a number.",
        });
        if (!scriptName)
            return;
        const folder = await vscode.window.showWorkspaceFolderPick({
            placeHolder: "Select target workspace folder",
        });
        if (!folder)
            return;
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
            const doc = await vscode.workspace.openTextDocument(vscode.Uri.file(targetPath));
            await vscode.window.showTextDocument(doc);
            // Offer to register the script if we have a project loaded
            if (projectManager.getCurrentProject()) {
                const registerAction = await vscode.window.showInformationMessage(`Script "${scriptName}" created successfully!\n` +
                    `Would you like to register it as a GMS2 resource?`, "Register Script", "Not Now");
                if (registerAction === "Register Script") {
                    await projectManager.registerScriptAsResource(targetPath, scriptName);
                }
            }
        }
        catch (err) {
            if (err && err.code === "EEXIST") {
                void vscode.window.showErrorMessage("File already exists: " + targetPath);
            }
            else {
                void vscode.window.showErrorMessage("Failed to create script: " +
                    (err?.message || String(err)));
            }
        }
    });
    const loadProject = vscode.commands.registerCommand("gml.loadProject", projectIntegration_1.loadGMS2ProjectCommand);
    const registerScript = vscode.commands.registerCommand("gml.registerScript", workspaceProvider_1.registerExistingScriptCommand);
    // Add all subscriptions
    context.subscriptions.push(completionProvider, hoverProvider, changeDocument, openDocument, createScript, loadProject, registerScript, projectManager, workspaceProvider);
    // Clean up diagnostics provider on deactivation
    context.subscriptions.push({
        dispose: () => diagnosticsProvider.dispose(),
    });
    // Export for external access
    context.subscriptions.push({
        dispose: () => {
            // Export the project manager for external access
            context.exports = {
                projectManager,
                workspaceProvider
            };
        }
    });
}
function deactivate() { }
