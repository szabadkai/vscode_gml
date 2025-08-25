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
exports.GMLDiagnosticsProvider = exports.GMLHoverProvider = exports.GMLCompletionProvider = void 0;
const vscode = __importStar(require("vscode"));
// GML built-in functions and variables
const GML_BUILTINS = [
    // Math functions
    "abs",
    "ceil",
    "floor",
    "round",
    "sqrt",
    "power",
    "log",
    "sin",
    "cos",
    "tan",
    "arcsin",
    "arccos",
    "arctan",
    "min",
    "max",
    "clamp",
    "lerp",
    // String functions
    "string",
    "string_length",
    "string_pos",
    "string_copy",
    "string_delete",
    "string_insert",
    "string_replace",
    "string_replace_all",
    "string_upper",
    "string_lower",
    "string_repeat",
    "string_trim",
    "string_split",
    // Array functions
    "array_create",
    "array_length",
    "array_copy",
    "array_sort",
    "array_reverse",
    "array_find_index",
    "array_contains",
    "array_push",
    "array_pop",
    // Drawing functions
    "draw_sprite",
    "draw_sprite_ext",
    "draw_text",
    "draw_text_ext",
    "draw_rectangle",
    "draw_circle",
    "draw_line",
    "draw_point",
    // Input functions
    "keyboard_check",
    "keyboard_check_pressed",
    "keyboard_check_released",
    "mouse_check_button",
    "mouse_check_button_pressed",
    "mouse_check_button_released",
    "gamepad_button_check",
    "gamepad_button_check_pressed",
    // Instance functions
    "instance_create_layer",
    "instance_destroy",
    "instance_exists",
    "instance_find",
    "instance_nearest",
    "instance_furthest",
    "instance_number",
    "instance_place",
    "instance_position",
    // Room functions
    "room_goto",
    "room_goto_next",
    "room_goto_previous",
    "room_restart",
    "room_set_width",
    "room_set_height",
    // Sound functions
    "audio_play_sound",
    "audio_stop_sound",
    "audio_pause_sound",
    "audio_resume_sound",
    "audio_sound_is_playing",
    // File functions
    "file_exists",
    "file_delete",
    "file_rename",
    "file_copy",
    "ini_open",
    "ini_read_string",
    "ini_write_string",
    "ini_close",
];
const GML_VARIABLES = [
    "x",
    "y",
    "xprevious",
    "yprevious",
    "xstart",
    "ystart",
    "hspeed",
    "vspeed",
    "speed",
    "direction",
    "friction",
    "gravity",
    "gravity_direction",
    "image_alpha",
    "image_blend",
    "image_angle",
    "image_index",
    "image_number",
    "image_speed",
    "image_xscale",
    "image_yscale",
    "depth",
    "persistent",
    "solid",
    "visible",
    "sprite_index",
    "mask_index",
    "bbox_left",
    "bbox_right",
    "bbox_top",
    "bbox_bottom",
    "bbox_left",
    "bbox_right",
    "bbox_top",
    "bbox_bottom",
    "room_width",
    "room_height",
    "view_enabled",
    "view_current",
    "view_xview",
    "view_yview",
    "view_wview",
    "view_hview",
    "view_xport",
    "view_yport",
    "view_wport",
    "view_hport",
];
const GML_KEYWORDS = [
    "if",
    "else",
    "switch",
    "case",
    "default",
    "break",
    "continue",
    "return",
    "exit",
    "for",
    "while",
    "do",
    "repeat",
    "with",
    "function",
    "var",
    "let",
    "globalvar",
    "enum",
    "try",
    "catch",
    "throw",
    "static",
    "const",
    "new",
    "delete",
    "typeof",
    "instanceof",
];
class GMLCompletionProvider {
    provideCompletionItems(document, position, token, context) {
        const items = [];
        // Add built-in functions
        GML_BUILTINS.forEach((func) => {
            const item = new vscode.CompletionItem(func, vscode.CompletionItemKind.Function);
            item.detail = "GML Built-in Function";
            item.documentation = new vscode.MarkdownString(`**${func}**\n\nBuilt-in GameMaker function.`);
            items.push(item);
        });
        // Add built-in variables
        GML_VARIABLES.forEach((variable) => {
            const item = new vscode.CompletionItem(variable, vscode.CompletionItemKind.Variable);
            item.detail = "GML Built-in Variable";
            item.documentation = new vscode.MarkdownString(`**${variable}**\n\nBuilt-in GameMaker variable.`);
            items.push(item);
        });
        // Add keywords
        GML_KEYWORDS.forEach((keyword) => {
            const item = new vscode.CompletionItem(keyword, vscode.CompletionItemKind.Keyword);
            item.detail = "GML Keyword";
            items.push(item);
        });
        return items;
    }
}
exports.GMLCompletionProvider = GMLCompletionProvider;
class GMLHoverProvider {
    provideHover(document, position, token) {
        const range = document.getWordRangeAtPosition(position);
        if (!range)
            return null;
        const word = document.getText(range);
        // Check if it's a built-in function
        if (GML_BUILTINS.includes(word)) {
            return new vscode.Hover([
                `**${word}**`,
                "Built-in GameMaker function",
                "```gml\n// Example usage\n${word}();\n```",
            ]);
        }
        // Check if it's a built-in variable
        if (GML_VARIABLES.includes(word)) {
            return new vscode.Hover([
                `**${word}**`,
                "Built-in GameMaker variable",
                "```gml\n// Example usage\nvar value = ${word};\n```",
            ]);
        }
        return null;
    }
}
exports.GMLHoverProvider = GMLHoverProvider;
class GMLDiagnosticsProvider {
    constructor() {
        this.diagnosticCollection =
            vscode.languages.createDiagnosticCollection("gml");
    }
    updateDiagnostics(document) {
        const diagnostics = [];
        const text = document.getText();
        // Check for common GML issues
        const lines = text.split("\n");
        lines.forEach((line, index) => {
            const lineNumber = index;
            // Check for missing semicolons (optional in GML but good practice)
            if (line.trim() &&
                !line.trim().endsWith(";") &&
                !line.trim().endsWith("{") &&
                !line.trim().endsWith("}") &&
                !line.trim().startsWith("//") &&
                !line.trim().startsWith("///") &&
                !line.trim().startsWith("/*") &&
                !line.trim().startsWith("*") &&
                !line.trim().startsWith("if") &&
                !line.trim().startsWith("for") &&
                !line.trim().startsWith("while") &&
                !line.trim().startsWith("switch") &&
                !line.trim().startsWith("function") &&
                !line.trim().startsWith("var") &&
                !line.trim().startsWith("let") &&
                !line.trim().startsWith("const")) {
                const range = new vscode.Range(lineNumber, line.length, lineNumber, line.length);
                const diagnostic = new vscode.Diagnostic(range, "Consider adding a semicolon at the end of this line", vscode.DiagnosticSeverity.Information);
                diagnostic.source = "GML Linter";
                diagnostics.push(diagnostic);
            }
        });
        this.diagnosticCollection.set(document.uri, diagnostics);
    }
    dispose() {
        this.diagnosticCollection.dispose();
    }
}
exports.GMLDiagnosticsProvider = GMLDiagnosticsProvider;
