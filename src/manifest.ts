// NOTE: Generated file. Edit scripts/manifest-contract.mjs and run `pnpm build:manifest`.

export const publicParts = {
	listItem: {
		note: "DOM hooks for ListItem. `content` holds the main content and `end` holds the trailing action; the row variant comes from the parent List.",
		parts: ["content", "end"],
		consumerParts: [],
		cssVars: [],
	},
	modal: {
		note: "DOM hooks for Modal. `--modal-pad` on the modal root publishes the body inset to snippets.",
		parts: ["footer"],
		consumerParts: [],
		cssVars: ["--modal-pad"],
	},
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
		cssVars: [],
	},
	tagInput: {
		note: "DOM hooks rendered by TagInput. They follow the Select styling contract; consumers do not render them.",
		parts: ["trigger", "option-label", "option-count"],
		consumerParts: [],
		cssVars: [],
	},
} as const;

export type PublicParts = typeof publicParts;
export type PublicPartUi = keyof PublicParts;
export type PublicPartOf<U extends PublicPartUi> =
	PublicParts[U]["parts"][number];
export type PublicConsumerPartOf<U extends PublicPartUi> =
	PublicParts[U]["consumerParts"][number];
export type PublicCssVarOf<U extends PublicPartUi> =
	PublicParts[U]["cssVars"][number];
