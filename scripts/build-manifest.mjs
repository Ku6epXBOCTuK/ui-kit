import { execSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const ROOT = process.cwd();
const OUT = resolve(ROOT, "src/manifest.ts");
const check = process.argv.includes("--check");

const CONTRACT = {
	select: {
		parts: [
			"trigger",
			"trigger-label",
			"trigger-meta",
			"trigger-caret",
			"option-mark",
			"option-label",
			"option-count",
		],
		note: "Consumer-rendered snippet parts. Set data-part on elements you render inside Select trigger and option snippets.",
	},
};

const banner = `// NOTE: Generated file. Edit scripts/build-manifest.mjs and run \`pnpm build:manifest\`.
`;

function render() {
	const lines = [banner, "export const publicParts = {"];
	for (const [ui, entry] of Object.entries(CONTRACT)) {
		lines.push(`\t"${ui}": {`);
		lines.push(`\t\tnote: ${JSON.stringify(entry.note)},`);
		lines.push("\t\tparts: [");
		for (const part of entry.parts)
			lines.push(`\t\t\t${JSON.stringify(part)},`);
		lines.push("\t\t],");
		lines.push("\t},");
	}
	lines.push("} as const;");
	lines.push("");
	lines.push("export type PublicParts = typeof publicParts;");
	lines.push("export type PublicPartUi = keyof PublicParts;");
	lines.push("export type PublicPartOf<U extends PublicPartUi> =");
	lines.push('\tPublicParts[U]["parts"][number];');
	lines.push("");
	return lines.join("\n");
}

async function verifySource() {
	const select = await readFile(
		resolve(ROOT, "src/components/Select.svelte"),
		"utf8",
	);
	for (const part of CONTRACT.select.parts) {
		if (!select.includes(`data-part="${part}"`)) {
			throw new Error(
				`Select.svelte missing data-part="${part}" selector/attribute contract`,
			);
		}
	}
}

function formatFile(file) {
	const cmd =
		process.platform === "win32"
			? `pnpm.cmd exec biome format --write "${file}"`
			: `pnpm exec biome format --write "${file}"`;
	execSync(cmd, { cwd: ROOT, stdio: "ignore" });
}

await verifySource();
const next = render();

if (check) {
	const tmp = resolve(ROOT, "src/manifest.check.ts");
	try {
		await writeFile(tmp, next, "utf8");
		formatFile(tmp);
		const formatted = await readFile(tmp, "utf8");
		let current = "";
		try {
			current = await readFile(OUT, "utf8");
		} catch {
			current = "";
		}
		if (current !== formatted) {
			console.error(
				"src/manifest.ts is out of date. Run `pnpm build:manifest`.",
			);
			process.exit(1);
		}
		console.log("manifest ok");
	} finally {
		await (await import("node:fs/promises")).rm(tmp, { force: true });
	}
} else {
	await writeFile(OUT, next, "utf8");
	formatFile(OUT);
	console.log("wrote src/manifest.ts");
}
