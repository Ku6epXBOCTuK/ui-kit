export const CONTRACT = {
	select: {
		note: "DOM hooks for Select. `consumerParts` are rendered by the consumer inside trigger/option snippets; the rest are rendered by the component.",
		parts: [
			"popover",
			"search",
			"list",
			"empty",
			"option",
			"footer",
			"trigger",
			"trigger-label",
			"trigger-meta",
			"trigger-caret",
			"option-mark",
			"option-label",
			"option-count",
		],
		consumerParts: [
			"trigger",
			"trigger-label",
			"trigger-meta",
			"trigger-caret",
			"option-mark",
			"option-label",
			"option-count",
		],
	},
	tagInput: {
		note: "DOM hooks rendered by TagInput. They follow the Select styling contract; consumers do not render them.",
		parts: ["trigger", "option-label", "option-count"],
		consumerParts: [],
	},
};

export function componentKeyFromFile(fileName) {
	return fileName
		.replace(/\.svelte$/, "")
		.replace(/^[A-Z]/, (char) => char.toLowerCase());
}
