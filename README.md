# Assets Ninja for VS Code

`Assets Ninja` 是一款 VS Code 扩展，旨在简化您在 Web 开发项目中使用图片资源的工作流程。它能智能地为您的资源提供自动补全，将其转换为即用型组件，并自动添加导入语句和图片预览。

## 功能特性

- **基于组件的自动补全**: 扩展会为您的资源生成一个组件风格的标签（例如 `<SvgMyIcon />`），而不仅仅是插入文件路径。
- **自动导入**: 当您从自动补全列表中选择一个资源时，所需的 `import` 语句会自动添加到文件顶部。
- **图片预览**: 将鼠标悬停在补全列表中的资源上，可以直接在编辑器中预览图片。
- **广泛的语言支持**: 支持 JavaScript、TypeScript、React (`.jsx`, `.tsx`) 和 Vue。
- **可定制的扫描**: 您可以配置扩展扫描资源的目录。

## 如何使用

1.  在支持的文件类型中，开始输入图片资源的名称（例如 `my-icon.svg`）。
2.  扩展将提供自动补全建议。
3.  从列表中选择所需的资源。
4.  扩展将插入一个组件标签（例如 `<SvgMyIcon />`）并在文件顶部添加相应的导入语句。

## 配置

您可以通过修改 VS Code 的设置 (`settings.json`) 来定制扩展的行为。

-   **`assets-ninja.include`**: 一个 glob 模式数组，用于指定要扫描资源的目录。
    -   **默认值**: `["**/assets/**/*"]`
    -   **示例**: 要包含 `src/images` 目录下的资源，请将 `"src/images/**/*"` 添加到数组中。

    ```json
    "assets-ninja.include": [
        "**/assets/**/*",
        "src/images/**/*"
    ]
    ```

-   **`assets-ninja.exclude`**: 一个 glob 模式数组，用于从扫描中排除特定目录。这对于忽略像 `node_modules` 这样的大型目录以提高性能非常有用。
    -   **默认值**: `["**/node_modules/**", "**/public/**", "**/.vercel/**", "**/.next/**", "**/dist/**", "**/output/**"]`

    ```json
    "assets-ninja.exclude": [
        "**/node_modules/**",
        "**/dist/**"
    ]
    ```

## 支持的文件类型

该扩展支持多种常见图片格式的自动补全，包括：

-   `.svg`
-   `.png`
-   `.jpg` / `.jpeg`
-   `.gif`

---

编程愉快！
