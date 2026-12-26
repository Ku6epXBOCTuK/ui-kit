<script lang="ts">
	import Badge from "../src/components/Badge.svelte";
	import Button from "../src/components/Button.svelte";
	import Chip from "../src/components/Chip.svelte";
	import ControlRow from "../src/components/ControlRow.svelte";
	import Field from "../src/components/Field.svelte";
	import FilterChips from "../src/components/FilterChips.svelte";
	import IconButton from "../src/components/IconButton.svelte";
	import InfoPopover from "../src/components/InfoPopover.svelte";
	import List from "../src/components/List.svelte";
	import ListItem from "../src/components/ListItem.svelte";
	import Modal from "../src/components/Modal.svelte";
	import Popover from "../src/components/Popover.svelte";
	import ScrollArea from "../src/components/ScrollArea.svelte";
	import Segmented from "../src/components/Segmented.svelte";
	import Select from "../src/components/Select.svelte";
	import TagInput from "../src/components/TagInput.svelte";
	import TextInput from "../src/components/TextInput.svelte";
	import ToggleChip from "../src/components/ToggleChip.svelte";
	import { createSelect } from "../src/headless/select.svelte.ts";

	const tones = [
		"neutral",
		"accent",
		"success",
		"warning",
		"danger",
		"info",
	] as const;
	const variants = ["soft", "solid", "outline"] as const;
	const statuses = [
		"backlog",
		"open",
		"in-progress",
		"blocked",
		"done",
		"cancelled",
	];

	let name = $state("");
	let email = $state("not-an-email");
	let modalOpen = $state(false);
	let popoverOpen = $state(false);
	let popoverAnchor = $state<HTMLButtonElement>();

	let single = $state<string | null>("open");
	const one = createSelect<string>({
		items: () => statuses,
		getLabel: (status) => status,
		onPick: (status) => {
			single = status;
		},
	});

	let picked = $state<string[]>(["open"]);
	const multi = createSelect<string>({
		items: () => statuses,
		getLabel: (status) => status,
		closeOnPick: false,
		onPick: (status) => {
			picked = picked.includes(status)
				? picked.filter((item) => item !== status)
				: [...picked, status];
		},
	});

	let rowStatus = $state<string | null>("open");
	const row = createSelect<string>({
		items: () => statuses,
		getLabel: (status) => status,
		onPick: (status) => {
			rowStatus = status;
		},
	});

	type View = "grid" | "list" | "table";
	type FilterStatus = "active" | "backlog" | "closed";

	let tags = $state(["bug", "ui"]);
	let openedChip = $state("none");
	let chipTags = $state(["ui", "ux"]);
	let toggled = $state(["open", "blocked"]);
	let view = $state<View>("grid");
	let statusFilter = $state<FilterStatus[]>(["active"]);
	const tagSuggestions = [
		"bug",
		"ui",
		"docs",
		"perf",
		"a11y",
		"select",
		"modal",
	];
</script>

{#snippet plus()}
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="2"
		stroke-linecap="round"
	>
		<path d="M12 5v14M5 12h14" />
	</svg>
{/snippet}

{#snippet trash()}
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="2"
		stroke-linecap="round"
	>
		<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
	</svg>
{/snippet}

{#snippet caret()}
	<span data-part="trigger-caret" aria-hidden="true">▾</span>
{/snippet}

{#snippet singleTrigger()}
	<button
		type="button"
		data-part="trigger"
		aria-expanded={one.open}
		aria-label="Status"
		onclick={() => one.toggle()}
	>
		<span data-part="trigger-label">{single ?? "Pick a status"}</span>
		{@render caret()}
	</button>
{/snippet}

{#snippet multiTrigger()}
	<button
		type="button"
		data-part="trigger"
		aria-expanded={multi.open}
		aria-label="Status filter"
		onclick={() => multi.toggle()}
	>
		<span data-part="trigger-label">Status</span>
		<span data-part="trigger-meta">{picked.length}</span>
		{@render caret()}
	</button>
{/snippet}

{#snippet rowTrigger()}
	<button
		type="button"
		data-part="trigger"
		aria-expanded={row.open}
		aria-label="Close reason"
		onclick={() => row.toggle()}
	>
		<span data-part="trigger-label">{rowStatus ?? "Pick a reason"}</span>
		{@render caret()}
	</button>
{/snippet}

{#snippet plainOption(status: string)}
	<span data-part="option-label">{status}</span>
{/snippet}

{#snippet markOption(status: string)}
	<span data-part="option-mark" aria-hidden="true">
		{#if picked.includes(status)}
			✓
		{/if}
	</span>
	<span data-part="option-label">{status}</span>
{/snippet}

{#snippet clearFooter()}
	<button type="button" onclick={() => (picked = [])}>Clear all</button>
{/snippet}

<div class="row">
	<span class="row-label">button / variant</span>
	<Button variant="primary" icon={plus}>Create</Button>
	<Button>Secondary</Button>
	<Button variant="ghost">Ghost</Button>
	<Button variant="danger">Delete</Button>
	<Button variant="primary" loading>Saving</Button>
	<Button disabled>Disabled</Button>
</div>

<div class="row">
	<span class="row-label">button / size</span>
	<Button size="sm">Small</Button>
	<Button size="md">Medium</Button>
	<Button size="lg">Large</Button>
</div>

<div class="row">
	<span class="row-label">icon button</span>
	<IconButton label="Add">{@render plus()}</IconButton>
	<IconButton label="Remove" variant="secondary">{@render trash()}</IconButton>
	<IconButton label="Selected" active>{@render plus()}</IconButton>
	<IconButton label="Disabled" disabled>{@render plus()}</IconButton>
</div>

<div class="row">
	<span class="row-label">badge / tone (soft)</span>
	{#each tones as tone (tone)}
		<Badge {tone} dot>{tone}</Badge>
	{/each}
</div>

<div class="row">
	<span class="row-label">badge / variant (danger)</span>
	{#each variants as variant (variant)}
		<Badge tone="danger" {variant}>{variant}</Badge>
	{/each}
	<Badge variant="outline" size="md">medium</Badge>
	<Badge variant="outline" size="xs">x-small</Badge>
	<Badge color="#7c4ddb" size="xs">custom violet</Badge>
</div>

<div class="row">
	<span class="row-label">chip / opened: {openedChip}</span>
	<Chip>LOG-166</Chip>
	<Chip onopen={() => (openedChip = "LOG-43")} openLabel="Open LOG-43"
		>LOG-43</Chip
	>
	{#each chipTags as tag (tag)}
		<Chip
			removeLabel={`Remove ${tag}`}
			onremove={() => (chipTags = chipTags.filter((item) => item !== tag))}
		>
			{tag}
		</Chip>
	{/each}
	<Chip unavailable hint="Task is gone">LOG-9</Chip>
</div>

<div class="row">
	<span class="row-label">toggle chip / pressed</span>
	{#each statuses.slice(0, 4) as status (status)}
		<ToggleChip
			active={toggled.includes(status)}
			onclick={() =>
				(toggled = toggled.includes(status)
					? toggled.filter((item) => item !== status)
					: [...toggled, status])}
		>
			{status}
		</ToggleChip>
	{/each}
	<ToggleChip active={true}>
		<span class="sample-dot"></span>
		with dot
	</ToggleChip>
	<ToggleChip disabled>disabled</ToggleChip>
	<ToggleChip active={true} disabled>pressed and disabled</ToggleChip>
</div>

<div class="row">
	<span class="row-label"
		>filter chips / all: {statusFilter.join(", ") || "none"}</span
	>
	<FilterChips
		label="Task statuses"
		allLabel="All"
		value={statusFilter}
		onchange={(next) => (statusFilter = next)}
		options={[
			{ value: "active", label: "Active" },
			{ value: "backlog", label: "Backlog" },
			{ value: "closed", label: "Closed" },
		]}
	/>
</div>

<div class="row">
	<span class="row-label">segmented / single choice: {view}</span>
	<Segmented
		label="View"
		value={view}
		onchange={(next) => (view = next)}
		options={[
			{ value: "grid", label: "Grid" },
			{ value: "list", label: "List" },
			{ value: "table", label: "Table" },
		]}
	/>
	<Segmented
		label="Disabled range"
		disabled
		value="week"
		options={[
			{ value: "day", label: "Day" },
			{ value: "week", label: "Week" },
		]}
	/>
</div>

<div class="row">
	<span class="row-label">segmented / wide</span>
	<div class="block">
		<Segmented
			label="Range"
			wide
			value="week"
			options={[
				{ value: "day", label: "Day" },
				{ value: "week", label: "Week" },
				{ value: "month", label: "Month" },
			]}
		/>
	</div>
</div>

<div class="row">
	<span class="row-label">field + input</span>
	<Field label="Project name" hint="Shown in the sidebar." required>
		{#snippet children(id)}
			<TextInput {id} bind:value={name} placeholder="untitled" />
		{/snippet}
	</Field>
	<Field label="Email" error="Enter a valid address.">
		{#snippet children(id)}
			<TextInput {id} type="email" invalid bind:value={email} />
		{/snippet}
	</Field>
	<Field label="Read only">
		{#snippet children(id)}
			<TextInput {id} value="locked" disabled />
		{/snippet}
	</Field>
</div>

<div class="row">
	<span class="row-label">select / single, searchable</span>
	<div class="block">
		<Select
			select={one}
			getKey={(status) => status}
			trigger={singleTrigger}
			option={plainOption}
			searchable
			searchPlaceholder="Filter statuses"
			listLabel="Status"
			isSelected={(status) => status === single}
			variant="field"
		/>
	</div>
</div>

<div class="row">
	<span class="row-label">select / multiselect, filter</span>
	<Select
		select={multi}
		getKey={(status) => status}
		trigger={multiTrigger}
		option={markOption}
		footer={clearFooter}
		listLabel="Statuses"
		multiselect
		isSelected={(status) => picked.includes(status)}
	/>
</div>

<div class="row">
	<span class="row-label">control row / shared height</span>
	<div class="block">
		<ControlRow>
			<div class="grow">
				<Select
					select={row}
					getKey={(status) => status}
					trigger={rowTrigger}
					option={plainOption}
					variant="field"
				/>
			</div>
			<Button>Close task</Button>
			{#snippet end()}
				<IconButton label="Delete">{@render trash()}</IconButton>
			{/snippet}
		</ControlRow>
	</div>
</div>

<div class="row">
	<span class="row-label">list / boxed, cards, plain</span>
	<div class="list-group">
		<List>
			<ListItem>
				<span>Boxed row</span>
				{#snippet end()}
					<IconButton label="Add">{@render plus()}</IconButton>
				{/snippet}
			</ListItem>
			<ListItem align="start">
				<div class="list-stack">
					<span>Tall row</span>
					<span class="list-muted">Aligned to the top</span>
				</div>
				{#snippet end()}
					<Button size="sm">Action</Button>
				{/snippet}
			</ListItem>
		</List>
		<List variant="cards">
			<ListItem>
				<span>Card row</span>
				{#snippet end()}
					<IconButton label="Add">{@render plus()}</IconButton>
				{/snippet}
			</ListItem>
			<ListItem>
				<span>Second card</span>
			</ListItem>
		</List>
		<List variant="plain">
			<ListItem>
				<span>Plain row</span>
				{#snippet end()}
					<IconButton label="Remove">{@render trash()}</IconButton>
				{/snippet}
			</ListItem>
		</List>
	</div>
</div>

<div class="row">
	<span class="row-label">scroll area / focus room (tab into a ring)</span>
	<div class="block">
		<div class="scroll-frame">
			<ScrollArea class="scroll-body">
				<div class="scroll-stack">
					<ControlRow>
						<Button variant="primary">Top row</Button>
						{#snippet end()}
							<IconButton label="Add">{@render plus()}</IconButton>
						{/snippet}
					</ControlRow>
					<ControlRow>
						<Button>Second row</Button>
						{#snippet end()}
							<IconButton label="Add">{@render plus()}</IconButton>
						{/snippet}
					</ControlRow>
					<ControlRow>
						<Button>Third row</Button>
						{#snippet end()}
							<IconButton label="Add">{@render plus()}</IconButton>
						{/snippet}
					</ControlRow>
					<ControlRow>
						<Button>Bottom row</Button>
						{#snippet end()}
							<IconButton label="Delete">{@render trash()}</IconButton>
						{/snippet}
					</ControlRow>
				</div>
			</ScrollArea>
		</div>
		<div class="scroll-frame scroll-frame-x">
			<ScrollArea axis="x" class="scroll-body">
				<div class="scroll-strip">
					<Button variant="primary">Left</Button>
					<Button>Middle</Button>
					<Button>Middle</Button>
					<Button>Middle</Button>
					<IconButton label="Right">{@render plus()}</IconButton>
				</div>
			</ScrollArea>
		</div>
	</div>
</div>

<div class="row">
	<span class="row-label">modal</span>
	<div class="block">
		<Button onclick={() => (modalOpen = true)}>Open dialog</Button>
		<Modal
			open={modalOpen}
			title="Delete task"
			size="wide"
			dismissable
			onclose={() => (modalOpen = false)}
		>
			<p>This task and its comments will be gone.</p>
			<Field label="Reason" hint="Shown in the activity feed.">
				{#snippet children(id)}
					<TextInput {id} placeholder="Optional" />
				{/snippet}
			</Field>
			{#snippet footer()}
				<Button onclick={() => (modalOpen = false)}>Cancel</Button>
				<Button variant="danger" onclick={() => (modalOpen = false)}
					>Delete</Button
				>
			{/snippet}
		</Modal>
	</div>
</div>

<div class="row">
	<span class="row-label">popover</span>
	<div class="block">
		<Button
			bind:element={popoverAnchor}
			onclick={() => (popoverOpen = !popoverOpen)}
		>
			Formats
		</Button>
		<Popover
			open={popoverOpen}
			anchor={popoverAnchor ?? null}
			role="menu"
			label="Formats"
			onclose={() => (popoverOpen = false)}
		>
			<Button variant="ghost">PNG</Button>
			<Button variant="ghost">JPG</Button>
			<Button variant="ghost">WebP</Button>
		</Popover>
	</div>
</div>

<div class="row">
	<span class="row-label">info popover / hover or tap</span>
	<div class="block">
		<InfoPopover
			text="Hover opens this with a mouse; a tap pins it. A second tap, a click outside or Escape closes it."
		>
			?
		</InfoPopover>
		<InfoPopover label="Tag input shortcuts">
			{#snippet icon()}
				<span aria-hidden="true">i</span>
			{/snippet}
			{#snippet content()}
				<span>
					<code>Enter</code>
					adds the highlighted tag. <code>Escape</code> closes this panel.
				</span>
			{/snippet}
		</InfoPopover>
		<InfoPopover label="Custom trigger">
			{#snippet trigger({ open, toggle })}
				<Button size="sm" variant="ghost" aria-expanded={open} onclick={toggle}>
					Details
				</Button>
			{/snippet}
			{#snippet content()}
				<span>The trigger is caller markup, so it calls toggle itself.</span>
			{/snippet}
		</InfoPopover>
	</div>
</div>

<div class="row">
	<span class="row-label">tag input</span>
	<div class="block">
		<TagInput
			value={tags}
			onchange={(next) => (tags = next)}
			suggestions={tagSuggestions}
			ariaLabel="Tags"
		/>
	</div>
</div>

<style>
	.block {
		display: flex;
		flex-direction: column;
		gap: 8px;
		width: 100%;
	}

	.list-group {
		display: flex;
		flex-direction: column;
		gap: 12px;
		width: 100%;
	}

	.list-stack {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.list-muted {
		color: var(--ui-fg-muted);
		font-size: var(--ui-fs-sm);
	}

	.sample-dot {
		width: 0.5625rem;
		height: 0.5625rem;
		border-radius: 50%;
		background: var(--ui-accent);
	}

	.grow {
		flex: 1 1 12rem;
		min-width: 0;
	}

	.scroll-frame {
		display: flex;
		flex-direction: column;
		height: 140px;
		border: 1px dashed rgb(255 255 255 / 0.25);
	}

	.scroll-frame-x {
		width: 260px;
		height: auto;
	}

	:global(.scroll-body) {
		flex: 1 1 auto;
		min-height: 0;
		min-width: 0;
	}

	.scroll-stack {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.scroll-strip {
		display: flex;
		gap: 8px;
		width: max-content;
	}
</style>
