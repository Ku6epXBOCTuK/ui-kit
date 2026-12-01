// NOTE: Generated file. Edit scripts/build-manifest.mjs and run `pnpm build:manifest`.

export const publicParts = {
	select: {
		note: "Consumer-rendered snippet parts. Set data-part on elements you render inside Select trigger and option snippets.",
		parts: [
			"trigger",
			"trigger-label",
			"trigger-meta",
			"trigger-caret",
			"option-mark",
			"option-label",
			"option-count",
		],
	},
} as const;

export type PublicParts = typeof publicParts;
export type PublicPartUi = keyof PublicParts;
export type PublicPartOf<U extends PublicPartUi> =
	PublicParts[U]["parts"][number];
