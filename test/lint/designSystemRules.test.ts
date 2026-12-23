/** @jest-environment node */
/* eslint-disable @typescript-eslint/no-var-requires */
process.env.DESIGN_LINT_ALL = "1"

const { Linter } = require("eslint")
const { execFileSync } = require("child_process")
const path = require("path")
const plugin = require("eslint-plugin-design-system")
const { compare } = require("../../lint/check-design")

const linter = new Linter()
Object.entries(plugin.rules).forEach(([name, rule]) => linter.defineRule(name, rule))

const pageRules = (jsx: string) =>
    linter
        .verify(`const page = ${jsx}`, {
            parserOptions: { ecmaVersion: 2022, sourceType: "module", ecmaFeatures: { jsx: true } },
            rules: Object.fromEntries(Object.keys(plugin.rules).map((name) => [name, "error"])),
        })
        .map((message: any) => message.ruleId || message.message)

// stylelint cannot load inside Jest, so it checks all the examples in one separate process
const lintStyles = (examples: string[]): string[][] => {
    const script = `
        const stylelint = require("stylelint")
        const config = { ...require("./stylelint.config"), ignoreFiles: [] }
        const examples = JSON.parse(require("fs").readFileSync(0, "utf8"))
        Promise.all(examples.map((code) => stylelint.lint({ code, config }))).then((all) =>
            console.log(JSON.stringify(all.map(({ results }) => results[0].warnings.map((w) => w.rule)))),
        )`
    const options = { cwd: path.resolve(__dirname, "../.."), input: JSON.stringify(examples), stdio: "pipe" }
    return JSON.parse(execFileSync(process.execPath, ["-e", script], options).toString())
}

describe("page rules", () => {
    it("reads every role from the stylesheet", () => {
        expect(plugin.roles).toHaveLength(21) // 20 roles and "prose"
        expect(plugin.roles).toEqual(expect.arrayContaining(["section-title", "body", "link-small", "prose"]))
    })

    it.each([
        ["a colour code", `<p style={{ color: "#49474e" }} />`, "no-hard-coded-colours"],
        ["a colour code in a constant", `{ darkest: "#0D1E57" }`, "no-hard-coded-colours"],
        ["an rgb colour", `<svg fill="rgb(0, 34, 102)" />`, "no-hard-coded-colours"],
        ["a named colour", `<p style={{ color: "red" }} />`, "no-inline-text-styles"],
        ["an inline font size", `<p style={{ fontSize: 19 }} />`, "no-inline-text-styles"],
        ["an inline font size in sx", `<Box sx={{ fontSize: size }} />`, "no-inline-text-styles"],
        ["a size class", `<p className="mb-2 fs-4" />`, "no-size-classes"],
        [
            "a weight class picked while the page runs",
            "<p className={`mb-2 ${on ? 'fw-bold' : ''}`} />",
            "no-size-classes",
        ],
        ["a heading class", `<p className="h2" />`, "no-size-classes"],
        ["a misspelled role", `<h2 className="type-secton-title" />`, "known-text-role"],
        ["a misspelled role outside the page", `"type-boddy"`, "known-text-role"],
        ["a coloured button", `<Button className="bg-secondary-5" />`, "no-button-overrides"],
        ["a padded link button", `<Link className="btn btn-primary px-4" />`, "no-button-overrides"],
    ])("catches %s", (_, code, rule) => {
        expect(pageRules(code)).toEqual([rule])
    })

    it.each([
        ["a role with a shared colour", `<h2 className="type-section-title text-primary-blue mb-4" />`],
        ["a shared colour variable", `<svg style={{ fill: "var(--color-secondary-5)" }} />`],
        ["layout styles", `<div style={{ height: "40px", marginTop: 8 }} />`],
        ["a button with spacing around it", `<Button variant="primary" className="mt-3 w-100" />`],
        ["bold words in a sentence", `<p>Pray for <b>Japan</b></p>`],
        ["a link to a place on the page", `<a href="#add" />`],
        ["ordinary words", `<p title="lead the way">h1</p>`],
    ])("allows %s", (_, code) => {
        expect(pageRules(code)).toEqual([])
    })
})

describe("stylesheet rules", () => {
    const caught = [
        ["a colour code", ".a { color: #49474e; }", "color-no-hex"],
        ["a named colour", ".a { background: white; }", "color-named"],
        ["an rgb colour", ".a { color: rgb(0, 34, 102); }", "declaration-property-value-allowed-list"],
        ["a font size", ".a { font-size: 19px; }", "property-disallowed-list"],
        [
            "a font size inside a media query",
            "@media (min-width: 1px) { .a { font-size: 1rem; } }",
            "property-disallowed-list",
        ],
        ["a font", '.a { font-family: "Proxima Nova"; }', "property-disallowed-list"],
        ["a weight", ".a { font-weight: 700; }", "property-disallowed-list"],
        ["a line height", ".a { line-height: 1.5; }", "property-disallowed-list"],
        ["a rule switched off by a comment", "/* stylelint-disable */ .a { color: #fff; }", "color-no-hex"],
    ]

    const allowed = [
        ["a shared colour", '.a { color: design-color("text"); background-color: $grey-2; }'],
        ["a shared colour made see-through", ".a { background-color: rgba($primary, 0.3); }"],
        ["a text role", '.a { @include type-role("body"); }'],
        ["layout", ".a { margin: 0 auto; border: 1px solid $grey-4; box-shadow: 0 4px 4px rgba(0, 0, 0, 0.1); }"],
    ]

    let results: string[][]
    beforeAll(() => {
        results = lintStyles([...caught, ...allowed].map(([, code]) => code))
    })

    it.each(caught.map(([name, , rule], i) => [name, rule, i] as const))("catches %s", (_, rule, i) => {
        expect(results[i]).toEqual([rule])
    })
    it.each(allowed.map(([name], i) => [name, i] as const))("allows %s", (_, i) => {
        expect(results[caught.length + i]).toEqual([])
    })
})

describe("exceptions list", () => {
    const entry = { path: "a.tsx", violations: 1, reason: "Moves in step 8" }
    const broken = [{ line: 1, text: "Hard-coded colour" }]
    const exists = () => true

    it("accepts a listed file at its recorded number", () => {
        expect(compare({ "a.tsx": broken }, [entry], exists)).toEqual([])
    })
    it("names the place in a file that is not listed", () => {
        expect(compare({ "b.tsx": broken }, [], exists)[0]).toContain("b.tsx:1  Hard-coded colour")
    })
    it("catches a listed file that gets worse", () => {
        expect(compare({ "a.tsx": [...broken, ...broken] }, [entry], exists)).toHaveLength(1)
    })
    it("asks for the entry of a finished or deleted file to be removed", () => {
        expect(compare({}, [entry], exists)[0]).toContain("Remove it")
        expect(compare({}, [entry], () => false)[0]).toContain("Remove it")
    })
    it("requires a reason", () => {
        expect(compare({ "a.tsx": broken }, [{ ...entry, reason: "" }], exists)).toHaveLength(1)
    })
})
