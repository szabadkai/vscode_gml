# GameMaker Studio 2 - GML Support

A VS Code extension that provides comprehensive support for GameMaker Language (GML) development, including syntax highlighting, code completion, snippets, language features, and **deep GMS2 project integration**.

## Features

### 🎨 Syntax Highlighting

- Full GML syntax support with proper tokenization
- Support for comments (single-line `//` and block `/* */`)
- String literals (single and double quotes)
- Numbers (decimal and hexadecimal)
- Keywords, functions, and variables

### 🔧 Code Completion

- Built-in GML functions (math, string, array, drawing, input, etc.)
- Built-in GML variables (x, y, speed, direction, etc.)
- Language keywords (if, for, while, function, etc.)
- Context-aware suggestions

### 💡 IntelliSense

- Hover information for built-in functions and variables
- Function documentation and usage examples
- Variable type information

### 📝 Code Snippets

- **Function templates**: `fn` - Create functions with JSDoc-style comments
- **Control structures**: `if`, `ife`, `for`, `while`, `repeat`, `switch`
- **GML-specific**: `with`, `try`, `var`, `globalvar`, `enum`
- **Event templates**: `draw`, `step`, `create` - Common GameMaker events

### 🚀 Commands

- **GMS2: Create Script** - Quickly create new GML script files with templates
- **GMS2: Load Project** - Load and parse GMS2 project files (.yyp)
- **GMS2: Register Script** - Register existing GML files as GMS2 resources

### ⚠️ Diagnostics

- Basic linting suggestions for code quality
- Missing semicolon warnings (optional in GML but good practice)

### 🔗 **GMS2 Project Integration** (NEW!)

- **Automatic project detection** - Automatically finds and loads .yyp files
- **Resource management** - Parses and tracks all GMS2 resources (scripts, objects, sprites, etc.)
- **Auto-registration** - Offers to register new GML files as GMS2 script resources
- **Project watching** - Monitors project changes and updates resource lists
- **Smart file handling** - Detects when GML files are created and offers integration

## Installation

### From VSIX

1. Download the `.vsix` file from releases
2. In VS Code, go to Extensions (Ctrl+Shift+X)
3. Click the "..." menu → "Install from VSIX..."
4. Select the downloaded file

### From Source

1. Clone this repository
2. Run `npm install`
3. Run `npm run compile`
4. Press F5 to run in Extension Development Host

## Usage

### Creating GML Files

- Files with `.gml` extension automatically get GML language support
- Use Command Palette (Ctrl+Shift+P) → "GMS2: Create Script" to create new scripts
- **NEW**: Automatically offers to register scripts as GMS2 resources when created!

### Using Snippets

Type the snippet prefix and press Tab:

- `fn` → Function template
- `if` → If statement
- `for` → For loop
- `draw` → Draw event template
- `step` → Step event template

### Code Completion

- Start typing any GML function or variable name
- Press Ctrl+Space to trigger suggestions
- Hover over functions and variables for documentation

### **GMS2 Project Integration**

1. **Load Project**: Use "GMS2: Load Project" command to load a .yyp file
2. **Auto-detection**: Extension automatically finds .yyp files in workspace
3. **Resource Registration**: New GML files automatically prompt for GMS2 registration
4. **Project Monitoring**: Watches for project changes and updates resource lists

## Supported GML Features

### Built-in Functions

- **Math**: `abs`, `ceil`, `floor`, `round`, `sqrt`, `sin`, `cos`, `tan`
- **String**: `string_length`, `string_copy`, `string_replace`
- **Array**: `array_create`, `array_length`, `array_sort`
- **Drawing**: `draw_sprite`, `draw_text`, `draw_rectangle`
- **Input**: `keyboard_check`, `mouse_check_button`, `gamepad_button_check`
- **Instances**: `instance_create_layer`, `instance_destroy`, `instance_exists`
- **Rooms**: `room_goto`, `room_restart`
- **Sound**: `audio_play_sound`, `audio_stop_sound`
- **Files**: `file_exists`, `ini_open`, `ini_read_string`

### Built-in Variables

- **Position**: `x`, `y`, `xprevious`, `yprevious`
- **Movement**: `hspeed`, `vspeed`, `speed`, `direction`
- **Physics**: `friction`, `gravity`, `gravity_direction`
- **Graphics**: `image_alpha`, `image_angle`, `image_index`
- **Room**: `room_width`, `room_height`
- **View**: `view_enabled`, `view_current`, `view_xview`

### Language Keywords

- **Control**: `if`, `else`, `switch`, `case`, `default`
- **Loops**: `for`, `while`, `do`, `repeat`
- **Functions**: `function`, `return`, `exit`
- **Variables**: `var`, `let`, `globalvar`, `const`
- **Other**: `with`, `try`, `catch`, `throw`, `enum`

## **GMS2 Project Integration Details**

### Automatic Project Detection

- Scans workspace for `.yyp` files on startup
- Automatically loads the first project found
- Watches for new project files being created

### Resource Parsing

- **Scripts** (.gml files) - Function libraries and utilities
- **Objects** (.yy files) - Game objects with events and properties
- **Sprites** (.yy files) - Image assets and animations
- **Sounds** (.yy files) - Audio assets
- **Rooms** (.yy files) - Level layouts and instances

### Smart File Registration

When you create a new `.gml` file:

1. Extension detects the new file
2. Checks if a GMS2 project is loaded
3. Offers to register it as a GMS2 script resource
4. Creates the necessary `.yy` resource file
5. Updates the project file to include the new resource

### Project File Structure

```
YourGame.yyp                    # Main project file
├── scripts/                    # Script resources
│   ├── player_controller.gml  # GML source code
│   └── player_controller.yy   # GMS2 resource metadata
├── objects/                    # Object resources
├── sprites/                    # Sprite resources
├── sounds/                     # Sound resources
└── rooms/                      # Room resources
```

## Development

### Project Structure

```
vscode_gml/
├── src/
│   ├── extension.ts              # Main extension entry point
│   ├── languageFeatures.ts       # Language features implementation
│   ├── projectIntegration.ts     # GMS2 project management
│   └── workspaceProvider.ts      # Workspace and file watching
├── syntaxes/
│   └── gml.tmLanguage.json      # TextMate grammar for syntax highlighting
├── snippets/
│   └── gml.code-snippets        # Code snippets
├── language-configuration.json   # Language configuration
└── package.json                  # Extension manifest
```

### Building

```bash
npm install          # Install dependencies
npm run compile     # Compile TypeScript
npm run watch       # Watch mode for development
npm run package     # Create VSIX package
```

### Testing

1. Open the project in VS Code
2. Press F5 to run in Extension Development Host
3. Create `.gml` files to test features
4. Use Command Palette to test commands
5. **Test GMS2 integration**:
    - Open a folder with a `.yyp` file
    - Create new `.gml` files
    - Watch automatic resource registration

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Changelog

### 0.0.1

- Initial release
- Basic GML syntax highlighting
- Code completion for built-in functions and variables
- Hover information
- Code snippets for common patterns
- Create script command
- Basic diagnostics
- **GMS2 project integration**
- **Automatic resource registration**
- **Project file parsing and monitoring**

## Roadmap

- [x] GMS2 project file (.yyp) support
- [x] Asset file (.yy) parsing
- [x] Automatic script registration
- [ ] Advanced error detection
- [ ] Code formatting
- [ ] Debugging support
- [ ] Project templates
- [ ] Marketplace integration
- [ ] **Resource dependency tracking**
- [ ] **Code navigation between resources**
- [ ] **Project validation and error checking**

## Support

- **Issues**: Report bugs and request features on GitHub
- **Discussions**: Ask questions and share ideas
- **Contributions**: Pull requests welcome!

---

Made with ❤️ for the GameMaker community
