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
exports.GMLWorkspaceProvider = void 0;
exports.registerExistingScriptCommand = registerExistingScriptCommand;
const vscode = __importStar(require("vscode"));
const path = __importStar(require("path"));
class GMLWorkspaceProvider {
    constructor(projectManager) {
        this.fileWatcher = null;
        this.projectManager = projectManager;
        this.initializeFileWatcher();
    }
    initializeFileWatcher() {
        // Watch for new .gml files
        this.fileWatcher = vscode.workspace.createFileSystemWatcher("**/*.gml");
        this.fileWatcher.onDidCreate(async (uri) => {
            await this.handleNewGMLFile(uri);
        });
        this.fileWatcher.onDidChange(async (uri) => {
            // Check if this is a newly created file that might need registration
            await this.checkFileRegistration(uri);
        });
    }
    async handleNewGMLFile(uri) {
        const fileName = path.basename(uri.fsPath, ".gml");
        // Check if we have a project loaded
        if (!this.projectManager.getCurrentProject()) {
            // No project loaded, just show info
            vscode.window.showInformationMessage(`Created GML file: ${fileName}.gml\n` +
                `Use "GMS2: Load Project" command to enable automatic resource registration.`);
            return;
        }
        // Check if this script is already registered
        const existingScript = this.projectManager.getScripts().find(script => script.name === fileName);
        if (existingScript) {
            vscode.window.showInformationMessage(`Script "${fileName}" is already registered in the GMS2 project.`);
            return;
        }
        // Offer to register the script
        const action = await vscode.window.showInformationMessage(`New GML file detected: ${fileName}.gml\n` +
            `Would you like to register it as a GMS2 script resource?`, "Register Script", "Not Now", "Don't Ask Again");
        switch (action) {
            case "Register Script":
                await this.projectManager.registerScriptAsResource(uri.fsPath, fileName);
                break;
            case "Don't Ask Again":
                // Could implement a setting to disable this prompt
                vscode.window.showInformationMessage("You can manually register scripts using the Command Palette: 'GMS2: Register Script'");
                break;
        }
    }
    async checkFileRegistration(uri) {
        // This could be used to detect if a file was created outside of VS Code
        // and then opened, offering registration
        const fileName = path.basename(uri.fsPath, ".gml");
        if (this.projectManager.getCurrentProject() &&
            !this.projectManager.getScripts().find(s => s.name === fileName)) {
            // File exists but isn't registered - could offer registration
            // This is less intrusive than the create event
        }
    }
    async registerExistingScript(uri) {
        const fileName = path.basename(uri.fsPath, ".gml");
        if (!this.projectManager.getCurrentProject()) {
            vscode.window.showErrorMessage("No GMS2 project loaded. Please load a project first.");
            return;
        }
        const existingScript = this.projectManager.getScripts().find(script => script.name === fileName);
        if (existingScript) {
            vscode.window.showInformationMessage(`Script "${fileName}" is already registered.`);
            return;
        }
        await this.projectManager.registerScriptAsResource(uri.fsPath, fileName);
    }
    dispose() {
        this.fileWatcher?.dispose();
    }
}
exports.GMLWorkspaceProvider = GMLWorkspaceProvider;
// Command to register an existing script
async function registerExistingScriptCommand() {
    const activeEditor = vscode.window.activeTextEditor;
    if (!activeEditor || activeEditor.document.languageId !== "gml") {
        vscode.window.showErrorMessage("Please open a GML file to register it as a GMS2 resource.");
        return;
    }
    const uri = activeEditor.document.uri;
    // Get the workspace provider instance
    const extension = vscode.extensions.getExtension("szabadkai.vscode-gml");
    if (extension && extension.exports && extension.exports.workspaceProvider) {
        await extension.exports.workspaceProvider.registerExistingScript(uri);
    }
    else {
        vscode.window.showErrorMessage("Workspace provider not available. Please reload the extension.");
    }
}
