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
exports.GMS2ProjectManager = void 0;
exports.loadGMS2ProjectCommand = loadGMS2ProjectCommand;
const vscode = __importStar(require("vscode"));
const path = __importStar(require("path"));
const fs = __importStar(require("fs/promises"));
class GMS2ProjectManager {
    constructor() {
        this.currentProject = null;
        this.projectWatcher = null;
        this.onProjectChangedEmitter = new vscode.EventEmitter();
        this.onProjectChanged = this.onProjectChangedEmitter.event;
        this.initializeProjectWatcher();
    }
    async initializeProjectWatcher() {
        // Watch for .yyp files in workspace
        const workspaceFolders = vscode.workspace.workspaceFolders;
        if (workspaceFolders) {
            for (const folder of workspaceFolders) {
                const yypFiles = await vscode.workspace.findFiles(new vscode.RelativePattern(folder, "**/*.yyp"));
                if (yypFiles.length > 0) {
                    // Found a GMS2 project
                    await this.loadProject(yypFiles[0].fsPath);
                    break;
                }
            }
        }
        // Watch for new .yyp files
        this.projectWatcher = vscode.workspace.createFileSystemWatcher("**/*.yyp");
        this.projectWatcher.onDidCreate(async (uri) => {
            await this.loadProject(uri.fsPath);
        });
        this.projectWatcher.onDidChange(async (uri) => {
            await this.loadProject(uri.fsPath);
        });
    }
    async loadProject(projectPath) {
        try {
            const projectData = await fs.readFile(projectPath, "utf-8");
            const project = JSON.parse(projectData);
            this.currentProject = {
                projectPath,
                resources: [],
                scripts: [],
                objects: [],
                sprites: [],
                sounds: [],
                rooms: []
            };
            // Parse resources from project
            if (project.resources) {
                for (const resource of project.resources) {
                    await this.parseResource(resource, projectPath);
                }
            }
            this.onProjectChangedEmitter.fire(this.currentProject);
            vscode.window.showInformationMessage(`Loaded GMS2 project: ${path.basename(projectPath)}`);
        }
        catch (error) {
            vscode.window.showErrorMessage(`Failed to load GMS2 project: ${error}`);
        }
    }
    async parseResource(resource, projectPath) {
        const resourcePath = path.join(path.dirname(projectPath), resource.path);
        try {
            const resourceData = await fs.readFile(resourcePath, "utf-8");
            const resourceContent = JSON.parse(resourceData);
            const baseResource = {
                resourceType: resource.resourceType,
                resourceName: resourceContent.name || resource.name,
                resourcePath: resourcePath,
                parent: resource.parent
            };
            switch (resource.resourceType) {
                case "GMScript":
                    this.currentProject.scripts.push({
                        name: resourceContent.name,
                        path: resourcePath,
                        isCompatibility: resourceContent.isCompatibility || false,
                        parent: baseResource
                    });
                    break;
                case "GMObject":
                    this.currentProject.objects.push({
                        name: resourceContent.name,
                        path: resourcePath,
                        spriteId: resourceContent.spriteId,
                        parent: baseResource
                    });
                    break;
                case "GMSprite":
                    this.currentProject.sprites.push({
                        name: resourceContent.name,
                        path: resourcePath,
                        parent: baseResource
                    });
                    break;
                case "GMSound":
                    this.currentProject.sounds.push({
                        name: resourceContent.name,
                        path: resourcePath,
                        parent: baseResource
                    });
                    break;
                case "GMRoom":
                    this.currentProject.rooms.push({
                        name: resourceContent.name,
                        path: resourcePath,
                        parent: baseResource
                    });
                    break;
            }
            this.currentProject.resources.push(baseResource);
        }
        catch (error) {
            // Resource file might not exist yet or be invalid
            console.warn(`Failed to parse resource ${resourcePath}:`, error);
        }
    }
    async registerScriptAsResource(scriptPath, scriptName) {
        if (!this.currentProject) {
            vscode.window.showErrorMessage("No GMS2 project loaded. Please open a project folder with a .yyp file.");
            return;
        }
        try {
            // Create the script resource file (.yy)
            const scriptDir = path.dirname(scriptPath);
            const scriptFileName = path.basename(scriptPath, ".gml");
            const scriptResourcePath = path.join(scriptDir, `${scriptFileName}.yy`);
            const scriptResource = {
                resourceType: "GMScript",
                resourceName: scriptName,
                resourcePath: scriptResourcePath,
                name: scriptName,
                isCompatibility: false,
                parent: {
                    name: "Scripts",
                    path: "folders/Scripts.yy"
                }
            };
            await fs.writeFile(scriptResourcePath, JSON.stringify(scriptResource, null, 2));
            // Add to project resources
            const relativePath = path.relative(path.dirname(this.currentProject.projectPath), scriptResourcePath);
            const projectResource = {
                resourceType: "GMScript",
                name: scriptName,
                path: relativePath.replace(/\\/g, "/") // GMS2 uses forward slashes
            };
            // Update project file
            await this.addResourceToProject(projectResource);
            vscode.window.showInformationMessage(`Script "${scriptName}" registered as GMS2 resource`);
        }
        catch (error) {
            vscode.window.showErrorMessage(`Failed to register script: ${error}`);
        }
    }
    async addResourceToProject(resource) {
        try {
            const projectData = await fs.readFile(this.currentProject.projectPath, "utf-8");
            const project = JSON.parse(projectData);
            if (!project.resources) {
                project.resources = [];
            }
            // Check if resource already exists
            const existingIndex = project.resources.findIndex((r) => r.name === resource.name && r.resourceType === resource.resourceType);
            if (existingIndex >= 0) {
                project.resources[existingIndex] = resource;
            }
            else {
                project.resources.push(resource);
            }
            await fs.writeFile(this.currentProject.projectPath, JSON.stringify(project, null, 2));
        }
        catch (error) {
            throw new Error(`Failed to update project file: ${error}`);
        }
    }
    getCurrentProject() {
        return this.currentProject;
    }
    getScripts() {
        return this.currentProject?.scripts || [];
    }
    getObjects() {
        return this.currentProject?.objects || [];
    }
    getSprites() {
        return this.currentProject?.sprites || [];
    }
    getSounds() {
        return this.currentProject?.sounds || [];
    }
    getRooms() {
        return this.currentProject?.rooms || [];
    }
    async findResourceByName(name, type) {
        if (!this.currentProject)
            return null;
        return this.currentProject.resources.find(resource => resource.resourceName === name && (!type || resource.resourceType === type)) || null;
    }
    dispose() {
        this.projectWatcher?.dispose();
        this.onProjectChangedEmitter.dispose();
    }
}
exports.GMS2ProjectManager = GMS2ProjectManager;
// Command to manually load a GMS2 project
async function loadGMS2ProjectCommand() {
    const projectFiles = await vscode.workspace.findFiles("**/*.yyp");
    if (projectFiles.length === 0) {
        vscode.window.showErrorMessage("No .yyp files found in workspace");
        return;
    }
    let projectPath;
    if (projectFiles.length === 1) {
        projectPath = projectFiles[0].fsPath;
    }
    else {
        const selected = await vscode.window.showQuickPick(projectFiles.map(f => path.basename(f.fsPath)), { placeHolder: "Select GMS2 project to load" });
        if (!selected)
            return;
        const selectedFile = projectFiles.find(f => path.basename(f.fsPath) === selected);
        if (!selectedFile)
            return;
        projectPath = selectedFile.fsPath;
    }
    // Get the project manager instance and load the project
    const projectManager = vscode.extensions.getExtension("szabadkai.vscode-gml")?.exports?.projectManager;
    if (projectManager) {
        await projectManager.loadProject(projectPath);
    }
}
