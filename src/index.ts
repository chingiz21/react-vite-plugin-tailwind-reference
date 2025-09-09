import path from 'path'
import fs from 'fs'
import type { Plugin } from 'vite'

interface TailwindReferenceConfig {
    disallowedFiles?: string[]
    referenceImports?: string[]
    debug?: boolean
    enablePlugin?: boolean
}

interface TailwindReferencePluginOptions extends TailwindReferenceConfig {
    configFile?: string
    configFileName?: string
}

const DEFAULT_CONFIG: Required<TailwindReferenceConfig> = {
    disallowedFiles: [
        'index.css',
        'app.css',
        'tailwind.css',
        'main.css',
        'typography.css'
    ],
    referenceImports: [
        '@reference "tailwindcss";',
        '@reference "@/index.css";'
    ],
    debug: false,
    enablePlugin: true
}

function loadConfigFile(configPath: string): TailwindReferenceConfig | null {
    try {
        if (!fs.existsSync(configPath)) {
            return null
        }

        const configContent = fs.readFileSync(configPath, 'utf-8')

        if (configPath.endsWith('.json')) {
            return JSON.parse(configContent)
        }

        if (configPath.endsWith('.js') || configPath.endsWith('.ts')) {
            console.warn('JS/TS config files not supported yet, please use JSON')
            return null
        }

        return null
    } catch (error) {
        console.error(`Error loading Tailwind reference config from ${configPath}:`, error)
        return null
    }
}

function findConfigFile(rootDir: string, configFileName?: string): string | null {
    const possibleNames = configFileName ? [configFileName] : [
        'tailwind-reference.config.json',
        'tailwind-reference.config.js',
        '.tailwind-reference.json',
        '.tailwind-referencerc'
    ]

    for (const name of possibleNames) {
        const fullPath = path.resolve(rootDir, name)
        if (fs.existsSync(fullPath)) {
            return fullPath
        }
    }

    return null
}

export function createTailwindReferencePlugin(
    options: TailwindReferencePluginOptions = {}
): Plugin {
    let finalConfig: Required<TailwindReferenceConfig>

    return {
        name: 'inject-tailwind-reference-for-apply',
        enforce: 'pre',
        configResolved(config) {
            let fileConfig: TailwindReferenceConfig = {}

            if (options.configFile) {
                const loadedConfig = loadConfigFile(path.resolve(config.root, options.configFile))
                if (loadedConfig) {
                    fileConfig = loadedConfig
                } else {
                    console.warn(`Tailwind reference config file not found: ${options.configFile}`)
                }
            } else {
                const configPath = findConfigFile(config.root, options.configFileName)
                if (configPath) {
                    const loadedConfig = loadConfigFile(configPath)
                    if (loadedConfig) {
                        fileConfig = loadedConfig
                        console.log(`Loaded Tailwind reference config from: ${configPath}`)
                    }
                }
            }

            finalConfig = {
                ...DEFAULT_CONFIG,
                ...fileConfig,
                ...options
            }

            if (finalConfig.debug) {
                console.log('🔧 Tailwind Reference Plugin Config:', finalConfig)
            }
        },
        transform(code, id) {
            if (!finalConfig.enablePlugin) {
                return null
            }

            const log = (message: string, ...args: any[]) => {
                if (finalConfig.debug) {
                    console.log(`[TailwindRef] ${message}`, ...args)
                }
            }

            log('🔍 Plugin checking file:', id)

            if (id.endsWith('.css')) {
                log('📄 Processing CSS file:', id)

                const fileName = path.basename(id)
                log('📝 File name:', fileName)

                if (finalConfig.disallowedFiles.includes(fileName)) {
                    log('🚫 Skipping disallowed file:', fileName)
                    return null
                }

                if (!code.includes('@apply')) {
                    log('❌ No @apply found in:', fileName)
                    return null
                }

                log('✅ Found @apply in:', fileName)

                if (finalConfig.debug) {
                    log('📋 Original code:', code)
                }

                const hasReferences = finalConfig.referenceImports.some(ref =>
                    code.includes(ref.replace(/['"@;]/g, ''))
                )

                if (hasReferences) {
                    log('🔄 References already present in:', fileName)
                    return null
                }

                const transformedCode = `${finalConfig.referenceImports.join('\n')}\n\n${code}`

                log('🔄 Transformed successfully:', fileName)

                if (finalConfig.debug) {
                    log('📤 Transformed code:\n', transformedCode)
                }

                return {
                    code: transformedCode,
                    map: null,
                }
            }

            return null
        },
    }
}

// Export types for external use
export type { TailwindReferenceConfig, TailwindReferencePluginOptions }

// Predefined configurations
export const createDevelopmentTailwindPlugin = (options?: TailwindReferencePluginOptions): Plugin =>
    createTailwindReferencePlugin({
        debug: true,
        ...options
    })

export const createProductionTailwindPlugin = (options?: TailwindReferencePluginOptions): Plugin =>
    createTailwindReferencePlugin({
        debug: false,
        ...options
    })

// Default export
export default createTailwindReferencePlugin