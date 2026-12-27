<script module lang="ts">
	export type ListVariant = "boxed" | "cards" | "plain";
	export const LIST_VARIANT = Symbol("ui-list-variant");
</script>

<script lang="ts">
	import { setContext, type Snippet } from "svelte";

	interface Props {
		/** Boxed rows inside a frame, cards separated by gaps, or plain rows without chrome. */
		variant?: ListVariant;
		/** ListItem rows. */
		children: Snippet;
		/** Extra classes on the list. */
		class?: string;
	}

	let { variant = "boxed", children, class: className = "" }: Props = $props();

	setContext(LIST_VARIANT, {
		get variant() {
			return variant;
		},
	});
</script>

<ul class="ui-list {className}" data-ui="list" data-variant={variant}>
	{@render children()}
</ul>

<style>
	.ui-list {
		list-style: none;
		margin: 0;
		padding: 0;
		min-width: 0;
	}

	.ui-list[data-variant="boxed"] {
		border: var(--ui-line-w) solid var(--ui-line);
		border-radius: var(--ui-r-panel);
		overflow: hidden;
	}

	.ui-list[data-variant="boxed"]
		> :global([data-ui="list-item"]:not(:last-child)) {
		border-bottom: var(--ui-line-w) solid var(--ui-line);
	}

	.ui-list[data-variant="cards"] {
		display: flex;
		flex-direction: column;
		gap: var(--ui-space-8);
	}
</style>
