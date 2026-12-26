import { readdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { format } from "./format.mjs";
import { CONTRACT, componentKeyFromFile } from "./manifest-contract.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const OUT = resolve(ROOT, "src/manifest.ts");
const COMPONENTS_DIR = resolve(ROOT, "src/components");
const check = process.argv.includes("--check");

const banner = `// NOTE: Generated file. Edit scripts/manifest-contract.mjs and run \`pnpm build:manifest\`.
`;

function render() {
	const lines = [banner, "export const publicParts = {"];
	for (const [ui, entry] of Object.entries(CONTRACT)) {
		lines.push(`\t${ui}: {`);
		lines.push(`\t\tnote: ${JSON.stringify(entry.note)},`);
		lines.push("\t\tparts: [");
		for (const part of entry.parts)
			lines.push(`\t\t\t${JSON.stringify(part)},`);
		lines.push("\t\t],");
		lines.push("\t\tconsumerParts: [");
		for (const part of entry.consumerParts)
			lines.push(`\t\t\t${JSON.stringify(part)},`);
		lines.push("\t\t],");
		lines.push("\t\tcssVars: [");
		for (const name of entry.cssVars)
			lines.push(`\t\t\t${JSON.stringify(name)},`);
		lines.push("\t\t],");
		lines.push("\t},");
	}
	lines.push("} as const;");
	lines.push("");
	lines.push("export type PublicParts = typeof publicParts;");
	lines.push("export type PublicPartUi = keyof PublicParts;");
	lines.push("export type PublicPartOf<U extends PublicPartUi> =");
	lines.push('\tPublicParts[U]["parts"][number];');
	lines.push("export type PublicConsumerPartOf<U extends PublicPartUi> =");
	lines.push('\tPublicParts[U]["consumerParts"][number];');
	lines.push("export type PublicCssVarOf<U extends PublicPartUi> =");
	lines.push('\tPublicParts[U]["cssVars"][number];');
	lines.push("");
	return lines.join("\n");
}

function extractDataParts(source) {
	const parts = new Set();
	for (const match of source.matchAll(/data-part=["']([^"']+)["']/g)) {
		parts.add(match[1]);
	}
	return parts;
}

async function verifySource() {
	const files = (await readdir(COMPONENTS_DIR))
		.filter((file) => file.endsWith(".svelte"))
		.sort((a, b) => a.localeCompare(b, "en"));

	const seen = new Set();
	for (const file of files) {
		const source = await readFile(resolve(COMPONENTS_DIR, file), "utf8");
		const found = extractDataParts(source);
		if (found.size === 0) continue;

		const key = componentKeyFromFile(file);
		const entry = CONTRACT[key];
		if (!entry) {
			const list = [...found].sort().join(", ");
			throw new Error(
				`${file} contains data-part hooks but has no CONTRACT entry: ${list}`,
			);
		}
		seen.add(key);

		const declared = new Set(entry.parts);
		for (const part of [...found].sort()) {
			if (!declared.has(part)) {
				throw new Error(`${file} contains undeclared data-part="${part}"`);
			}
		}
		for (const part of entry.parts) {
			if (!found.has(part)) {
				throw new Error(`${file} missing declared data-part="${part}"`);
			}
		}

		const cssVars = entry.cssVars ?? [];
		if (cssVars.length !== new Set(cssVars).size) {
			throw new Error(`${key}.cssVars contains duplicates`);
		}
		const body = source.match(new RegExp(`\\.ui-${key}-body\\s*\\{([^}]*)\\}`));
		for (const name of cssVars) {
			if (!new RegExp(`(?:^|\\s)${name}\\s*:`, "m").test(source)) {
				throw new Error(`${file} does not declare ${name}`);
			}
			const usesPad =
				body && new RegExp(`padding:[^;]*var\\(${name}\\)`).test(body[1]);
			if (!usesPad) {
				throw new Error(
					`${file}: .ui-${key}-body padding must use var(${name})`,
				);
			}
		}

		const consumer = new Set(entry.consumerParts);
		for (const part of entry.consumerParts) {
			if (!declared.has(part)) {
				throw new Error(
					`${key}.consumerParts contains "${part}" not present in parts`,
				);
			}
		}
		if (consumer.size !== entry.consumerParts.length) {
			throw new Error(`${key}.consumerParts contains duplicates`);
		}
		if (declared.size !== entry.parts.length) {
			throw new Error(`${key}.parts contains duplicates`);
		}
	}

	for (const key of Object.keys(CONTRACT)) {
		if (!seen.has(key)) {
			throw new Error(
				`CONTRACT.${key} has no matching component source with data-part hooks`,
			);
		}
	}
}

await verifySource();
const next = await format(render(), OUT);

if (check) {
	const current = await readFile(OUT, "utf8").catch(() => "");
	if (current !== next) {
		console.error("src/manifest.ts is out of date. Run `pnpm build:manifest`.");
		process.exit(1);
	}
	console.log("manifest ok");
} else {
	await writeFile(OUT, next, "utf8");
	console.log("wrote src/manifest.ts");
}
