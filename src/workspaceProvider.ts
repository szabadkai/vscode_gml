import * as vscode from "vscode";
import * as path from "path";
import { GMS2ProjectManager } from "./projectIntegration";

export class GMLWorkspaceProvider {
    private projectManager: GMS2ProjectManager;
    private fileWatcher: vscode.FileSystemWatcher | null = null;

    constructor(projectManager: GMS2ProjectManager) {
        this.projectManager = projectManager;
        this.initializeFileWatcher();
    }

    private initializeFileWatcher(): void {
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

    private async handleNewGMLFile(uri: vscode.Uri): Promise<void> {
        const fileName = path.basename(uri.fsPath, ".gml");
        
        // Check if we have a project loaded
        if (!this.projectManager.getCurrentProject()) {
            // No project loaded, just show info
            vscode.window.showInformationMessage(
                `Created GML file: ${fileName}.gml\n` +
                `Use "GMS2: Load Project" command to enable automatic resource registration.`
            );
            return;
        }

        // Check if this script is already registered
        const existingScript = this.projectManager.getScripts().find(
            script => script.name === fileName
        );

        if (existingScript) {
            vscode.window.showInformationMessage(
                `Script "${fileName}" is already registered in the GMS2 project.`
            );
            return;
        }

        // Offer to register the script
        const action = await vscode.window.showInformationMessage(
            `New GML file detected: ${fileName}.gml\n` +
            `Would you like to register it as a GMS2 script resource?`,
            "Register Script",
            "Not Now",
            "Don't Ask Again"
        );

        switch (action) {
            case "Register Script":
                await this.projectManager.registerScriptAsResource(uri.fsPath, fileName);
                break;
            case "Don't Ask Again":
                // Could implement a setting to disable this prompt
                vscode.window.showInformationMessage(
                    "You can manually register scripts using the Command Palette: 'GMS2: Register Script'"
                );
                break;
        }
    }

    private async checkFileRegistration(uri: vscode.Uri): Promise<void> {
        // This could be used to detect if a file was created outside of VS Code
        // and then opened, offering registration
        const fileName = path.basename(uri.fsPath, ".gml");
        
        if (this.projectManager.getCurrentProject() && 
            !this.projectManager.getScripts().find(s => s.name === fileName)) {
            
            // File exists but isn't registered - could offer registration
            // This is less intrusive than the create event
        }
    }

    public async registerExistingScript(uri: vscode.Uri): Promise<void> {
        const fileName = path.basename(uri.fsPath, ".gml");
        
        if (!this.projectManager.getCurrentProject()) {
            vscode.window.showErrorMessage(
                "No GMS2 project loaded. Please load a project first."
            );
            return;
        }

        const existingScript = this.projectManager.getScripts().find(
            script => script.name === fileName
        );

        if (existingScript) {
            vscode.window.showInformationMessage(
                `Script "${fileName}" is already registered.`
            );
            return;
        }

        await this.projectManager.registerScriptAsResource(uri.fsPath, fileName);
    }

    public dispose(): void {
        this.fileWatcher?.dispose();
    }
}

// Command to register an existing script
export async function registerExistingScriptCommand(): Promise<void> {
    const activeEditor = vscode.window.activeTextEditor;
    
    if (!activeEditor || activeEditor.document.languageId !== "gml") {
        vscode.window.showErrorMessage(
            "Please open a GML file to register it as a GMS2 resource."
        );
        return;
    }

    const uri = activeEditor.document.uri;
    
    // Get the workspace provider instance
    const extension = vscode.extensions.getExtension("szabadkai.vscode-gml");
    if (extension && extension.exports && extension.exports.workspaceProvider) {
        await extension.exports.workspaceProvider.registerExistingScript(uri);
    } else {
        vscode.window.showErrorMessage(
            "Workspace provider not available. Please reload the extension."
        );
    }
}
