<script lang="ts">
	import type { Snippet } from "svelte";
	import IconButton from "./IconButton.svelte";

	type Size = "default" | "wide" | "full";

	interface Props {
		/** Whether the dialog is shown; closing reports back through onclose. */
		open: boolean;
		/** Heading, also the default accessible name. */
		title: string;
		/** Overrides title as the accessible name when the heading is not enough. */
		label?: string;
		/** default, wide or full width. */
		size?: Size;
		/** Closes on a backdrop click; Escape and the close button work either way. */
		dismissable?: boolean;
		/** Called whenever the dialog closes, including Escape and the backdrop. */
		onclose: () => void;
		/** Replaces the default close glyph. */
		closeIcon?: Snippet;
		/** Header actions shown next to the close button. */
		actions?: Snippet;
		/** Full-width footer below the scrollable body. */
		footer?: Snippet;
		/** Dialog body. */
		children: Snippet;
	}

	let {
		open,
		title,
		label,
		size = "default",
		dismissable = false,
		onclose,
		closeIcon,
		actions,
		footer,
		children,
	}: Props = $props();

	let panel: HTMLDialogElement | undefined = $state();
	let pressedOnBackdrop = false;

	$effect(() => {
		if (open && panel !== undefined && !panel.open) {
			panel.showModal();
			return;
		}
		if (!open && panel?.open) panel.close();
	});

	function trackPress(event: MouseEvent) {
		pressedOnBackdrop = event.target === panel;
	}

	function closeFromBackdrop(event: MouseEvent) {
		if (event.target === panel && pressedOnBackdrop) {
			panel?.close();
		}
		pressedOnBackdrop = false;
	}
</script>

<dialog
	bind:this={panel}
	class="ui-modal"
	aria-label={label ?? title}
	data-ui="modal"
	data-size={size}
	{onclose}
	onmousedown={dismissable ? trackPress : undefined}
	onclick={dismissable ? closeFromBackdrop : undefined}
>
	<div class="ui-modal-top">
		<h2 class="ui-modal-title">{title}</h2>
		<div class="ui-modal-end">
			{#if actions}
				{@render actions()}
			{/if}
			<IconButton label={`Close ${title}`} onclick={() => panel?.close()}>
				{#if closeIcon}
					{@render closeIcon()}
				{:else}
					&times;
				{/if}
			</IconButton>
		</div>
	</div>
	<div class="ui-modal-body">
		{@render children()}
	</div>
	{#if footer}
		<footer class="ui-modal-footer" data-part="footer">
			{@render footer()}
		</footer>
	{/if}
</dialog>

<style>
	.ui-modal {
		--modal-pad: var(--ui-space-32);
		width: 30rem;
		max-width: calc(100vw - var(--ui-space-32));
		max-height: calc(100dvh - var(--ui-space-32));
		padding: 0;
		border: var(--ui-line-w) solid var(--ui-line);
		border-radius: var(--ui-r-panel);
		background: var(--ui-panel);
		color: var(--ui-fg);
		box-shadow: var(--ui-shadow-panel);
		font-family: var(--ui-font);
		font-size: var(--ui-fs-md);
		line-height: var(--ui-lh);
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}

	.ui-modal:not([open]) {
		display: none;
	}

	.ui-modal[data-size="wide"] {
		width: 45rem;
	}

	.ui-modal[data-size="full"] {
		--modal-pad: var(--ui-space-12);
		width: fit-content;
		max-width: calc(100dvw - var(--ui-space-32));
	}

	.ui-modal[data-size="full"] .ui-modal-top {
		padding: var(--ui-space-8) var(--modal-pad);
	}

	.ui-modal[data-size="full"] .ui-modal-title {
		min-width: 0;
		font-size: var(--ui-fs-md);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.ui-modal-end {
		flex: none;
		display: flex;
		align-items: center;
		gap: var(--ui-space-4);
	}

	.ui-modal-top {
		flex: none;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--ui-space-8);
		padding: var(--ui-space-24) var(--modal-pad) var(--ui-space-8);
	}

	.ui-modal-title {
		margin: 0;
		font-family: var(--ui-font);
		font-size: var(--ui-fs-lg);
		font-weight: 600;
		line-height: 1.2;
		letter-spacing: -0.01em;
		color: var(--ui-fg);
	}

	.ui-modal-body {
		flex: 1 1 auto;
		min-height: 0;
		overflow-y: auto;
		display: flex;
		flex-direction: column;
		padding: 0 var(--modal-pad) var(--modal-pad);
	}

	.ui-modal-footer {
		flex: none;
		display: flex;
		flex-wrap: wrap;
		justify-content: flex-end;
		gap: var(--ui-space-8);
		padding: var(--ui-space-12) var(--modal-pad);
		border-top: var(--ui-line-w) solid var(--ui-line);
	}

	.ui-modal::backdrop {
		background: var(--ui-backdrop);
	}
</style>
