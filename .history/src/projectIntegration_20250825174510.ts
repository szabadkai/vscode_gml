import * as vscode from "vscode";
import * as path from "path";
import * as fs from "fs/promises";

interface GMS2Resource {
    resourceType: string;
    resourceName: string;
    resourcePath: string;
    parent?: GMS2Resource;
}

interface GMS2Project {
    projectPath: string;
    resources: GMS2Resource[];
    scripts: GMS2Script[];
    objects: GMS2Object[];
    sprites: GMS2Sprite[];
    sounds: GMS2Sound[];
    rooms: GMS2Room[];
}

interface GMS2Script {
    name: string;
    path: string;
    isCompatibility: boolean;
    parent: GMS2Resource;
}

interface GMS2Object {
    name: string;
    path: string;
    spriteId?: string;
    parent: GMS2Resource;
}

interface GMS2Sprite {
    name: string;
    path: string;
    parent: GMS2Resource;
}

interface GMS2Sound {
    name: string;
    path: string;
    parent: GMS2Resource;
}

interface GMS2Room {
    name: string;
    path: string;
    parent: GMS2Resource;
}

export class GMS2ProjectManager {
    private currentProject: GMS2Project | null = null;
    private projectWatcher: vscode.FileSystemWatcher | null = null;
    private readonly onProjectChangedEmitter = new vscode.EventEmitter<GMS2Project>();

    public readonly onProjectChanged = this.onProjectChangedEmitter.event;

    constructor() {
        this.initializeProjectWatcher();
    }

    private async initializeProjectWatcher(): Promise<void> {
        // Watch for .yyp files in workspace
        const workspaceFolders = vscode.workspace.workspaceFolders;
        if (workspaceFolders) {
            for (const folder of workspaceFolders) {
                const yypFiles = await vscode.workspace.findFiles(
                    new vscode.RelativePattern(folder, "**/*.yyp")
                );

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

    public async loadProject(projectPath: string): Promise<void> {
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
        } catch (error) {
            vscode.window.showErrorMessage(`Failed to load GMS2 project: ${error}`);
        }
    }

    private async parseResource(resource: any, projectPath: string): Promise<void> {
        const resourcePath = path.join(path.dirname(projectPath), resource.path);
        
        try {
            const resourceData = await fs.readFile(resourcePath, "utf-8");
            const resourceContent = JSON.parse(resourceData);

            const baseResource: GMS2Resource = {
                resourceType: resource.resourceType,
                resourceName: resourceContent.name || resource.name,
                resourcePath: resourcePath,
                parent: resource.parent
            };

            switch (resource.resourceType) {
                case "GMScript":
                    this.currentProject!.scripts.push({
                        name: resourceContent.name,
                        path: resourcePath,
                        isCompatibility: resourceContent.isCompatibility || false,
                        parent: baseResource
                    });
                    break;
                case "GMObject":
                    this.currentProject!.objects.push({
                        name: resourceContent.name,
                        path: resourcePath,
                        spriteId: resourceContent.spriteId,
                        parent: baseResource
                    });
                    break;
                case "GMSprite":
                    this.currentProject!.sprites.push({
                        name: resourceContent.name,
                        path: resourcePath,
                        parent: baseResource
                    });
                    break;
                case "GMSound":
                    this.currentProject!.sounds.push({
                        name: resourceContent.name,
                        path: resourcePath,
                        parent: baseResource
                    });
                    break;
                case "GMRoom":
                    this.currentProject!.rooms.push({
                        name: resourceContent.name,
                        path: resourcePath,
                        parent: baseResource
                    });
                    break;
            }

            this.currentProject!.resources.push(baseResource);
        } catch (error) {
            // Resource file might not exist yet or be invalid
            console.warn(`Failed to parse resource ${resourcePath}:`, error);
        }
    }

    public async registerScriptAsResource(scriptPath: string, scriptName: string): Promise<void> {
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
        } catch (error) {
            vscode.window.showErrorMessage(`Failed to register script: ${error}`);
        }
    }

    private async addResourceToProject(resource: any): Promise<void> {
        try {
            const projectData = await fs.readFile(this.currentProject!.projectPath, "utf-8");
            const project = JSON.parse(projectData);

            if (!project.resources) {
                project.resources = [];
            }

            // Check if resource already exists
            const existingIndex = project.resources.findIndex(
                (r: any) => r.name === resource.name && r.resourceType === resource.resourceType
            );

            if (existingIndex >= 0) {
                project.resources[existingIndex] = resource;
            } else {
                project.resources.push(resource);
            }

            await fs.writeFile(this.currentProject!.projectPath, JSON.stringify(project, null, 2));
        } catch (error) {
            throw new Error(`Failed to update project file: ${error}`);
        }
    }

    public getCurrentProject(): GMS2Project | null {
        return this.currentProject;
    }

    public getScripts(): GMS2Script[] {
        return this.currentProject?.scripts || [];
    }

    public getObjects(): GMS2Object[] {
        return this.currentProject?.objects || [];
    }

    public getSprites(): GMS2Sprite[] {
        return this.currentProject?.sprites || [];
    }

    public getSounds(): GMS2Sound[] {
        return this.currentProject?.sounds || [];
    }

    public getRooms(): GMS2Room[] {
        return this.currentProject?.rooms || [];
    }

    public async findResourceByName(name: string, type?: string): Promise<GMS2Resource | null> {
        if (!this.currentProject) return null;

        return this.currentProject.resources.find(
            resource => resource.resourceName === name && (!type || resource.resourceType === type)
        ) || null;
    }

    public dispose(): void {
        this.projectWatcher?.dispose();
        this.onProjectChangedEmitter.dispose();
    }
}

// Command to manually load a GMS2 project
export async function loadGMS2ProjectCommand(): Promise<void> {
    const projectFiles = await vscode.workspace.findFiles("**/*.yyp");
    
    if (projectFiles.length === 0) {
        vscode.window.showErrorMessage("No .yyp files found in workspace");
        return;
    }

    let projectPath: string;
    if (projectFiles.length === 1) {
        projectPath = projectFiles[0].fsPath;
    } else {
        const selected = await vscode.window.showQuickPick(
            projectFiles.map(f => path.basename(f.fsPath)),
            { placeHolder: "Select GMS2 project to load" }
        );
        
        if (!selected) return;
        
        const selectedFile = projectFiles.find(f => path.basename(f.fsPath) === selected);
        if (!selectedFile) return;
        
        projectPath = selectedFile.fsPath;
    }

    // Get the project manager instance and load the project
    const projectManager = vscode.extensions.getExtension("szabadkai.vscode-gml")?.exports?.projectManager;
    if (projectManager) {
        await projectManager.loadProject(projectPath);
    }
}
