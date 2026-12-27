<script lang="ts">
	import { getContext, type Snippet } from "svelte";
	import type { HTMLLiAttributes } from "svelte/elements";
	import { LIST_VARIANT, type ListVariant } from "./List.svelte";

	type Align = "start" | "center";

	interface Props extends HTMLLiAttributes {
		/** Cross-axis alignment of the content and the end action. */
		align?: Align;
		/** Main content of the row. */
		children?: Snippet;
		/** Trailing action pinned to the right. */
		end?: Snippet;
		/** Extra classes on the row. */
		class?: string;
	}

	let {
		align = "center",
		children,
		end,
		class: className = "",
		...rest
	}: Props = $props();

	const list = getContext<{ variant: ListVariant } | undefined>(LIST_VARIANT);
	const variant = $derived<ListVariant>(list?.variant ?? "plain");
</script>

<li
	{...rest}
	class="ui-list-item {className}"
	data-ui="list-item"
	data-variant={variant}
	data-align={align}
>
	<div class="ui-list-item-main" data-part="content">
		{@render children?.()}
	</div>
	{#if end}
		<div class="ui-list-item-end" data-part="end">{@render end()}</div>
	{/if}
</li>

<style>
	.ui-list-item {
		display: flex;
		align-items: center;
		gap: var(--ui-space-12);
		min-width: 0;
		padding: var(--ui-space-12);
	}

	.ui-list-item[data-align="start"] {
		align-items: flex-start;
	}

	.ui-list-item:hover {
		background: var(--ui-hover);
	}

	.ui-list-item[data-variant="cards"] {
		border: var(--ui-line-w) solid var(--ui-line);
		border-radius: var(--ui-r-control);
		background: var(--ui-surface);
	}

	.ui-list-item-main {
		flex: 1 1 auto;
		min-width: 0;
	}

	.ui-list-item-end {
		flex: none;
		display: flex;
		align-items: center;
		gap: var(--ui-space-8);
	}
</style>
