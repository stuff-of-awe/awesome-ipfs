// SPDX-License-Identifier: MPL-2.0
// Run from the repository root: bun test ./tests/mise.test.js

import { describe, expect, test } from "bun:test";

const { tools, env, alias } = Bun.TOML.parse(
    await Bun.file(new URL("../mise.toml", import.meta.url)).text(),
);
const commandWords = (name) => alias?.[name]?.trim().split(/[ \t]+/);

describe("mise toolchain policy", () => {
    const removedTools = [
        "node", "python", "go", "java",
        "npm", "yarn", "pip", "make",
        "gofmt", "black", "isort", "ruff", "prettier", "eslint",
        "pytest", "jest", "vitest",
    ];

    test.each(removedTools)("does not declare %s as a tool", (tool) => {
        expect(Object.keys(tools)).not.toContain(tool);
    });

    test("does not export Node or Python runtime settings", () => {
        const removedSettings = Object.keys(env ?? {}).filter(
            (name) => name === "NODE_ENV" || name.startsWith("PYTHON"),
        );
        expect(removedSettings).toEqual([]);
    });

    test.each([
        ["build", ["cargo", "build", "--release"]],
        ["test", ["cargo", "test"]],
    ])("%s uses Cargo alone", (name, command) => {
        expect(commandWords(name)).toEqual(command);
    });

    test("lint checks formatting and fmt writes with Deno", () => {
        expect(commandWords("lint")).toEqual(["deno", "fmt", "--check"]);
        expect(commandWords("fmt")).toEqual(["deno", "fmt"]);
    });
});
