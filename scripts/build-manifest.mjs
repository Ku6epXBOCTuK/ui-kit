import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { CONTRACT, componentKeyFromFile } from "./manifest-contract.mjs";

const ROOT = process.cwd();
const DIST_DIR = resolve(ROOT, "dist");
const OUT_JS = resolve(DIST_DIR, "manifest.js");
const OUT_DTS = resolve(DIST_DIR, "manifest.d.ts");
const COMPONENTS_DIR = resolve(ROOT, "src/components");
const check = process.argv.includes("--check");

const banner = `// NOTE: Generated file. Edit scripts/manifest-contract.mjs and run \`pnpm build:manifest\`.
`;

function renderJs() {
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
		lines.push("\t},");
	}
	lines.push("};");
	lines.push("");
	return lines.join("\n");
}

function renderDts() {
	const lines = [banner, "export declare const publicParts: {"];
	for (const [ui, entry] of Object.entries(CONTRACT)) {
		lines.push(`\treadonly ${ui}: {`);
		lines.push("\t\treadonly note: string;");
		lines.push("\t\treadonly parts: readonly [");
		for (const part of entry.parts)
			lines.push(`\t\t\t${JSON.stringify(part)},`);
		lines.push("\t\t];");
		lines.push("\t\treadonly consumerParts: readonly [");
		for (const part of entry.consumerParts)
			lines.push(`\t\t\t${JSON.stringify(part)},`);
		lines.push("\t\t];");
		lines.push("\t};");
	}
	lines.push("};");
	lines.push("");
	lines.push("export type PublicParts = typeof publicParts;");
	lines.push("export type PublicPartUi = keyof PublicParts;");
	lines.push("export type PublicPartOf<U extends PublicPartUi> =");
	lines.push('\tPublicParts[U]["parts"][number];');
	lines.push("export type PublicConsumerPartOf<U extends PublicPartUi> =");
	lines.push('\tPublicParts[U]["consumerParts"][number];');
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
const nextJs = renderJs();
const nextDts = renderDts();

if (check) {
	const tmpJs = resolve(DIST_DIR, "manifest.check.js");
	const tmpDts = resolve(DIST_DIR, "manifest.check.d.ts");
	try {
		await mkdir(DIST_DIR, { recursive: true });
		await writeFile(tmpJs, nextJs, "utf8");
		await writeFile(tmpDts, nextDts, "utf8");
		const currentJs = await readFile(OUT_JS, "utf8").catch(() => "");
		const currentDts = await readFile(OUT_DTS, "utf8").catch(() => "");
		if (currentJs !== nextJs || currentDts !== nextDts) {
			console.error(
				"dist/manifest.js or dist/manifest.d.ts is out of date. Run `pnpm build:manifest`.",
			);
			process.exit(1);
		}
		console.log("manifest ok");
	} finally {
		await rm(tmpJs, { force: true });
		await rm(tmpDts, { force: true });
	}
} else {
	await mkdir(DIST_DIR, { recursive: true });
	await writeFile(OUT_JS, nextJs, "utf8");
	await writeFile(OUT_DTS, nextDts, "utf8");
	console.log("wrote dist/manifest.js and dist/manifest.d.ts");
}
