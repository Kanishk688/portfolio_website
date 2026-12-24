// KINDS — har tarah ke project ke shabd ek jagah (card aur project page dono yahin se lete hain).
// Naya medium jode to content.config.ts me naam dalo aur yahan ek line.
type Kind = {
  unit: string;      // ek cheez ka naam
  units: string;     // bahut saari
  verb: string;      // card ke button pe
  back: string;      // "Back to all work" kahan le jaye
  more: string;      // neeche wali list ka naam
};
const KINDS: Record<string, Kind> = {
  illustration: { unit: 'illustration', units: 'illustrations', verb: 'See', back: '/#illustration', more: 'More books' },
  comics: { unit: 'page', units: 'pages', verb: 'Read', back: '/#comics', more: 'More comics' },
  campaign: { unit: 'image', units: 'images', verb: 'See', back: '/#campaign', more: 'More campaigns' },
  layout: { unit: 'page', units: 'sample pages', verb: 'See', back: '/#kits', more: 'More print design' },
};
export const kindOf = (medium: string): Kind => KINDS[medium] ?? KINDS.illustration;
