<script lang="ts">
	import type { Snippet } from "svelte";
	import type { HTMLInputAttributes } from "svelte/elements";

	type Size = "sm" | "md" | "lg";

	interface Props extends Omit<HTMLInputAttributes, "size" | "value"> {
		/** Bindable text. */
		value?: string;
		/** sm, md or lg height and text step. */
		size?: Size;
		/** Marks the input invalid. */
		invalid?: boolean;
		/** Uses the monospace face. */
		mono?: boolean;
		/** Content before the input, for example a search icon. */
		start?: Snippet;
		/** Content after the input, for example a clear button. */
		end?: Snippet;
		/** Bindable native input element. */
		element?: HTMLInputElement;
	}

	let {
		value = $bindable(""),
		size = "md",
		invalid = false,
		mono = false,
		type = "text",
		class: className = "",
		start,
		end,
		element = $bindable(),
		...rest
	}: Props = $props();
</script>

<div
	class="ui-input-root"
	data-ui="input"
	data-size={size}
	data-mono={mono || undefined}
	data-invalid={invalid || undefined}
	data-has-start={start ? true : undefined}
	data-has-end={end ? true : undefined}
>
	{#if start}
		<span class="ui-input-affix">{@render start()}</span>
	{/if}
	<input
		{...rest}
		bind:this={element}
		{type}
		bind:value
		aria-invalid={invalid || undefined}
		class="ui-input {className}"
	/>
	{#if end}
		<span class="ui-input-affix">{@render end()}</span>
	{/if}
</div>

<style>
	.ui-input-root {
		display: flex;
		align-items: center;
		box-sizing: border-box;
		width: 100%;
		min-width: 0;
		height: var(--ui-control-h-md);
		padding: 0 var(--ui-space-12);
		gap: var(--ui-space-8);
		border: var(--ui-field-line-w) solid var(--ui-field-line);
		border-radius: var(--ui-r-control);
		background: var(--ui-field);
		color: var(--ui-fg);
		font-family: var(--ui-font);
		font-size: var(--ui-fs-md);
		line-height: var(--ui-lh);
		transition:
			border-color var(--ui-duration) ease,
			background-color var(--ui-duration) ease;
	}

	.ui-input-root[data-size="sm"] {
		height: var(--ui-control-h-sm);
		padding: 0 var(--ui-space-8);
		font-size: var(--ui-fs-sm);
	}

	.ui-input-root[data-size="lg"] {
		height: var(--ui-control-h-lg);
		padding: 0 var(--ui-space-16);
		font-size: var(--ui-fs-lg);
	}

	.ui-input-root[data-mono] {
		font-family: var(--ui-font-mono);
	}

	.ui-input-root:hover:not(:focus-within):has(.ui-input:not(:disabled)) {
		background: var(--ui-hover);
	}

	.ui-input-root:focus-within {
		outline: var(--ui-focus-ring-w) solid var(--ui-focus);
		outline-offset: -1px;
		border-color: var(--ui-line-strong);
	}

	.ui-input-root[data-invalid] {
		border-color: var(--ui-danger);
	}

	.ui-input-root[data-invalid]:focus-within {
		outline-color: var(--ui-danger);
	}

	.ui-input-root:has(.ui-input:disabled) {
		background: var(--ui-bg-muted);
		color: var(--ui-fg-muted);
	}

	.ui-input {
		display: block;
		flex: 1 1 auto;
		box-sizing: border-box;
		width: 100%;
		min-width: 0;
		height: 100%;
		padding: 0;
		border: 0;
		background: transparent;
		color: inherit;
		font: inherit;
		line-height: inherit;
		outline: none;
	}

	.ui-input::placeholder {
		color: var(--ui-fg-muted);
	}

	.ui-input:disabled {
		cursor: not-allowed;
	}

	.ui-input-affix {
		display: inline-flex;
		align-items: center;
		flex: none;
		color: var(--ui-fg-muted);
	}

	@media (prefers-reduced-motion: reduce) {
		.ui-input-root {
			transition: none;
		}
	}
</style>
