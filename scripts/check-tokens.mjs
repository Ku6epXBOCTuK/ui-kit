// NOTE: Guards the token contract: themes share the spacing rule and token set,
// dark blocks only override their own light block, var(--ui-*) resolves and no
// hct() reaches a shipped file.
import { readFile, readdir, stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import postcss from "postcss";
import { SPACE_STEPS } from "./scale.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));

async function read(path) {
	return readFile(new URL(`../${path}`, import.meta.url), "utf8");
}

function blocks(css, theme) {
	const result = { light: new Map(), dark: new Map() };

	postcss.parse(css).walkRules((rule) => {
		const selector = rule.selector.replace(/\s+/g, " ").trim();
		const own =
			theme === "kawaii"
				? selector.includes('data-ui-theme="kawaii"')
				: !selector.includes('data-ui-theme="kawaii"') &&
					selector.includes(":root");
		if (!own) return;

		const dark = selector.includes('data-ui-mode="dark"');
		const target = dark ? result.dark : result.light;
		rule.walkDecls((decl) => {
			if (decl.prop.startsWith("--ui-")) target.set(decl.prop, decl.value);
		});
	});

	return result;
}

function diff(actual, expected, label) {
	return [...expected]
		.filter((name) => !actual.has(name))
		.map((name) => `${label}: missing ${name}`);
}

async function sources(dir) {
	const entries = await readdir(new URL(`../${dir}`, import.meta.url), {
		withFileTypes: true,
	});
	const found = [];
	for (const entry of entries) {
		const path = `${dir}/${entry.name}`;
		if (entry.isDirectory()) found.push(...(await sources(path)));
		else if (/\.(svelte|css|ts|html|mjs)$/.test(entry.name)) found.push(path);
	}
	return found;
}

async function exists(path) {
	try {
		await stat(new URL(`../${path}`, import.meta.url));
		return true;
	} catch {
		return false;
	}
}

const tool = blocks(await read("tokens/tool.css"), "tool");
const kawaii = blocks(await read("tokens/kawaii.css"), "kawaii");

const errors = [];
const expectedSpacing = new Map(
	SPACE_STEPS.map((px) => [`--ui-space-${px}`, `${px}px`]),
);

for (const [label, theme] of Object.entries({ tool, kawaii })) {
	if (theme.light.size === 0) errors.push(`${label}: no light tokens found`);
	errors.push(...diff(theme.light, theme.dark.keys(), `${label} dark`));

	const spacing = new Set(
		[...theme.light.keys()].filter((name) => name.startsWith("--ui-space-")),
	);
	for (const [name, value] of expectedSpacing) {
		if (!spacing.has(name)) errors.push(`${label} light: missing ${name}`);
		else if (theme.light.get(name) !== value)
			errors.push(`${label} light: ${name} must be ${value}`);
	}
	for (const name of spacing) {
		if (!expectedSpacing.has(name))
			errors.push(`${label} light: extra ${name}`);
	}
	for (const name of theme.dark.keys()) {
		if (expectedSpacing.has(name))
			errors.push(`${label} dark: must not override ${name}`);
	}
}

const contract = new Set(tool.light.keys());
errors.push(...diff(kawaii.light, contract, "kawaii light"));
for (const name of kawaii.light.keys()) {
	if (!contract.has(name)) errors.push(`kawaii light: extra ${name}`);
}

const files = [...(await sources("tokens")), "tokens.css"];
if (await exists("src")) files.push(...(await sources("src")));
if (await exists("preview")) files.push(...(await sources("preview")));

let references = 0;
for (const file of files) {
	const css = await read(file);
	if (/\bhct\(/.test(css) && !file.endsWith(".src.css")) {
		errors.push(`${file}: hct() leaks into a shipped file`);
	}
	for (const match of css.matchAll(/var\(\s*(--ui-[\w-]+)/g)) {
		references += 1;
		if (!contract.has(match[1])) errors.push(`${file}: undefined ${match[1]}`);
	}
}

if (errors.length > 0) {
	console.log(errors.join("\n"));
	process.exitCode = 1;
} else {
	console.log(
		`Token contract: ${contract.size} tokens, themes in parity, ${references} references resolved.`,
	);
}
