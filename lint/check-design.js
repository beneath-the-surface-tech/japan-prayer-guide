/* eslint-disable @typescript-eslint/no-var-requires */
// Checks every page, component and stylesheet against the design system: npm run lint:design
//
// It fails when:
//   1. a file that is not in design-exceptions.json breaks a rule
//   2. a file in the list breaks more rules than the number recorded for it
//   3. a file in the list no longer breaks any rule, or no longer exists, so its entry should go
process.env.DESIGN_LINT_ALL = "1"

const fs = require("fs")
const path = require("path")
const { ESLint } = require("eslint")

const root = path.resolve(__dirname, "..")
const relative = (file) => path.relative(root, file).split(path.sep).join("/")

async function findViolations() {
    const { default: stylelint } = await import("stylelint")
    const plugin = require("eslint-plugin-design-system")
    const eslint = new ESLint({
        cwd: root,
        useEslintrc: false,
        // "eslint-disable" comments do not switch these rules off
        allowInlineConfig: false,
        errorOnUnmatchedPattern: false,
        overrideConfig: {
            parser: "@typescript-eslint/parser",
            parserOptions: { ecmaVersion: 2022, sourceType: "module", ecmaFeatures: { jsx: true } },
            plugins: ["design-system"],
            rules: Object.fromEntries(Object.keys(plugin.rules).map((name) => [`design-system/${name}`, "error"])),
        },
    })
    const [pages, styles] = await Promise.all([
        eslint.lintFiles(["app", "components", "lib", "pages"].map((dir) => `${dir}/**/*.{js,jsx,ts,tsx}`)),
        stylelint.lint({ cwd: root, files: ["{app,components,pages,styles}/**/*.{css,scss}"] }),
    ])
    const found = {}
    const add = (file, line, text) => (found[relative(file)] ??= []).push({ line, text })
    pages.forEach((file) => file.messages.forEach((m) => add(file.filePath, m.line, m.message)))
    styles.results.forEach((file) => {
        file.warnings.forEach((w) => add(file.source, w.line, w.text))
        // A stylesheet that cannot be read must not count as a pass
        file.parseErrors.forEach((e) => add(file.source, e.line, e.text))
    })
    return found
}

function compare(found, exceptions, exists) {
    const problems = []
    const show = (file) => found[file].map(({ line, text }) => `    ${file}:${line}  ${text}`)
    const listed = new Map(exceptions.map((entry) => [entry.path, entry]))

    Object.keys(found)
        .filter((file) => !listed.has(file))
        .forEach((file) => problems.push([`${file} does not follow the design system:`, ...show(file)].join("\n")))

    exceptions.forEach(({ path: file, violations, reason }) => {
        const count = (found[file] || []).length
        if (!reason) problems.push(`${file} is in design-exceptions.json without a reason.`)
        if (!exists(file)) problems.push(`${file} no longer exists. Remove it from design-exceptions.json.`)
        else if (count === 0)
            problems.push(`${file} now follows the design system. Remove it from design-exceptions.json.`)
        else if (count > violations)
            problems.push(
                [`${file} may break the rules ${violations} times, but does so ${count} times:`, ...show(file)].join(
                    "\n",
                ),
            )
    })
    return problems
}

async function main() {
    const found = await findViolations()
    if (process.argv.includes("--counts")) {
        console.log(JSON.stringify(Object.fromEntries(Object.entries(found).map(([f, v]) => [f, v.length])), null, 4))
        return
    }
    const { files } = JSON.parse(fs.readFileSync(path.join(root, "design-exceptions.json"), "utf8"))
    const problems = compare(found, files, (file) => fs.existsSync(path.join(root, file)))
    if (problems.length) {
        console.error(problems.join("\n\n"))
        console.error("\nThe text roles and colours are in styles/type-roles.scss and styles/tokens/.")
        process.exitCode = 1
        return
    }
    console.log(`Design check passed. ${files.length} files are on the exceptions list.`)
}

module.exports = { compare, findViolations }
if (require.main === module)
    main().catch((error) => {
        console.error(error)
        process.exitCode = 1
    })
