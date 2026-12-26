import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { compileModule } from "svelte/compiler";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { createServer } from "vite";
import { CONTRACT } from "./manifest-contract.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const packageName = "@ku6epxboctuk/ui-kit";

function npmCli() {
	const dir = path.dirname(process.execPath);
	for (const candidate of [
		path.join(dir, "node_modules/npm/bin/npm-cli.js"),
		path.resolve(dir, "../lib/node_modules/npm/bin/npm-cli.js"),
	]) {
		if (existsSync(candidate)) return candidate;
	}
	throw new Error("npm-cli.js not found next to node");
}

function run(command, args, cwd) {
	return new Promise((resolve, reject) => {
		const child = spawn(command, args, {
			cwd,
			stdio: ["ignore", "pipe", "pipe"],
		});
		let stdout = "";
		let stderr = "";
		child.stdout.on("data", (chunk) => (stdout += chunk));
		child.stderr.on("data", (chunk) => (stderr += chunk));
		child.on("error", reject);
		child.on("close", (code) => {
			if (code === 0) resolve(stdout);
			else
				reject(
					new Error(`${path.basename(command)} exited with ${code}\n${stderr}`),
				);
		});
	});
}

const tmp = await mkdtemp(path.join(os.tmpdir(), "ui-kit-package-"));
let server;
try {
	const packed = await run(
		process.execPath,
		[npmCli(), "pack", "--json", "--ignore-scripts", "--pack-destination", tmp],
		root,
	);
	const [{ filename }] = JSON.parse(packed);
	const installed = path.join(tmp, "node_modules", packageName);
	await mkdir(installed, { recursive: true });
	await run(
		"tar",
		["-xzf", path.join(tmp, filename), "-C", installed, "--strip-components=1"],
		tmp,
	);

	const smoke = path.join(tmp, "check.mjs");
	await writeFile(
		smoke,
		[
			`import { publicParts } from "${packageName}/manifest";`,
			`import { placePopover } from "${packageName}/headless/popover.svelte.ts";`,
			"const point = placePopover(",
			"{ top: 10, left: 10, right: 50, bottom: 30 },",
			"{ width: 100, height: 80 },",
			"{ width: 400, height: 300 },",
			");",
			"if (typeof point.top !== 'number' || typeof point.left !== 'number')",
			"throw new Error('placePopover returned invalid coordinates');",
			"console.log(JSON.stringify(publicParts));",
			"",
		].join("\n"),
	);
	const actual = JSON.parse((await run(process.execPath, [smoke], tmp)).trim());
	if (JSON.stringify(actual) !== JSON.stringify(CONTRACT)) {
		throw new Error(
			"installed publicParts does not match the manifest contract",
		);
	}

	for (const name of ["select.svelte.js", "tags.svelte.js"]) {
		const source = await readFile(
			path.join(installed, "dist/headless", name),
			"utf8",
		);
		for (const generate of ["client", "server"]) {
			compileModule(source, { filename: name, generate });
		}
	}

	const svelteJson = fileURLToPath(import.meta.resolve("svelte/package.json"));
	const requireFromSvelte = createRequire(svelteJson);
	await cp(path.dirname(svelteJson), path.join(tmp, "node_modules/svelte"), {
		recursive: true,
		dereference: true,
	});
	await cp(
		path.resolve(path.dirname(requireFromSvelte.resolve("clsx")), ".."),
		path.join(tmp, "node_modules/clsx"),
		{ recursive: true, dereference: true },
	);
	await writeFile(
		path.join(tmp, "main.js"),
		[
			`import Select from "${packageName}/components/Select.svelte";`,
			`import InfoPopover from "${packageName}/components/InfoPopover.svelte";`,
			`import ListItem from "${packageName}/components/ListItem.svelte";`,
			`import { createSelect } from "${packageName}/headless/select.svelte.ts";`,
			"void [Select, InfoPopover, ListItem, createSelect];",
			"",
		].join("\n"),
	);
	server = await createServer({
		root: tmp,
		configFile: false,
		plugins: [svelte()],
		optimizeDeps: {
			include: [
				`${packageName}/components/Select.svelte`,
				`${packageName}/components/InfoPopover.svelte`,
				`${packageName}/components/ListItem.svelte`,
				`${packageName}/headless/select.svelte.ts`,
			],
		},
		server: { port: 0, host: "127.0.0.1" },
	});
	await server.listen();
	const { port } = server.httpServer.address();
	const response = await fetch(`http://127.0.0.1:${port}/main.js`);
	if (!response.ok) throw new Error(`vite dev failed with ${response.status}`);
	console.log(`package ok: ${filename}`);
} finally {
	await server?.close();
	await rm(tmp, { recursive: true, force: true });
}
