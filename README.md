# vite-plugin-tailwind-reference

A Vite plugin that automatically injects Tailwind CSS references for CSS files using `@apply` directives. This is particularly useful when working with Tailwind CSS v4 and component-specific CSS files.

## Installation

```bash
npm install --save-dev vite-plugin-tailwind-reference
```

## Usage

### Basic Usage

```typescript
// vite.config.ts
import { defineConfig } from "vite";
import { createTailwindReferencePlugin } from "vite-plugin-tailwind-reference";

export default defineConfig({
    plugins: [
        createTailwindReferencePlugin(),
        // ... other plugins
    ],
});
```

### With Options

```typescript
// vite.config.ts
import { defineConfig } from "vite";
import { createTailwindReferencePlugin } from "vite-plugin-tailwind-reference";

export default defineConfig({
    plugins: [
        createTailwindReferencePlugin({
            debug: true,
            disallowedFiles: ["index.css", "main.css"],
            referenceImports: [
                '@reference "tailwindcss";',
                '@reference "@/styles/globals.css";',
            ],
        }),
        // ... other plugins
    ],
});
```

### Using Configuration File

Create a `tailwind-reference.config.json`:

```json
{
    "debug": true,
    "enablePlugin": true,
    "disallowedFiles": ["index.css", "app.css", "tailwind.css"],
    "referenceImports": [
        "@reference \"tailwindcss\";",
        "@reference \"@/index.css\";"
    ]
}
```

## Configuration

### Options

| Option             | Type       | Default                                                                  | Description                 |
| ------------------ | ---------- | ------------------------------------------------------------------------ | --------------------------- |
| `debug`            | `boolean`  | `false`                                                                  | Enable debug logging        |
| `enablePlugin`     | `boolean`  | `true`                                                                   | Enable/disable the plugin   |
| `disallowedFiles`  | `string[]` | `['index.css', 'app.css', 'tailwind.css', 'main.css', 'typography.css']` | Files to skip processing    |
| `referenceImports` | `string[]` | `['@reference "tailwindcss";', '@reference "@/index.css";']`             | Reference imports to inject |
| `configFile`       | `string`   | `undefined`                                                              | Path to config file         |
| `configFileName`   | `string`   | `undefined`                                                              | Custom config file name     |

## License

MIT
