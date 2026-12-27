// NOTE: Single source of truth for the spacing scale: 4px steps up to 24px,
// 8px layout cadence above it. Names equal their pixel values so a new step
// can be added without renumbering or changing any existing token.

const FINE_MAX = 24;
const COARSE_STEP = 8;
const MAX = 64;

export const SPACE_STEPS = [
	...Array.from({ length: FINE_MAX / 4 }, (_, i) => (i + 1) * 4),
	...Array.from(
		{ length: (MAX - FINE_MAX) / COARSE_STEP },
		(_, i) => FINE_MAX + (i + 1) * COARSE_STEP,
	),
];

export function spacingDeclarations(indent = "\t\t") {
	return SPACE_STEPS.map((px) => `${indent}--ui-space-${px}: ${px}px;`).join(
		"\n",
	);
}
