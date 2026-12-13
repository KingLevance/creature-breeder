import type { ElementId } from './elements';
import type { Skeleton } from '../genome';

/**
 * Designed species. Each is built around one concept: a fixed body, fixed signature features (drawn by the
 * renderer's species code) and its own colour scheme, instead of a random mix of parts. Genes still vary its size,
 * proportions, stars, stats and moves.
 */
export interface SpeciesDef {
  id: string; name: string; concept: string; el: ElementId; skel: Skeleton; form: string;
  /** Fixed looks: these replace whatever the genome rolled. */
  looks: Record<string, string | number>;
  /** Colours: hide, pale panels, deep shade, the signature accent, its hot core, limbs, eyes. */
  pal: { base: string; light: string; dark: string; accent: string; glow: string; limb: string; out?: string };
}

export const SPECIES: SpeciesDef[] = [
  {
    id: 'cinderhound', name: 'Cinderhound', concept: 'A hound of banked coals: soot-black, with a mane and tail of living flame.',
    el: 'ember', skel: 'quad', form: 'canine',
    looks: { head: 'snout', ears: 'none', horns: 'none', crest: 'none', wings: 'none', tail: 'none', feet: 'claws', coat: 'smooth', pattern: 'plain', twotone: 'none', eyes: 'slit', iris: 'gold', mood: 'fierce', girth: -0.1, height: -0.3, torso: 0.4, neck: 0.3 },
    pal: { base: '#3a3140', light: '#5a4d63', dark: '#221b28', accent: '#ff6a1a', glow: '#ffd23f', limb: '#1e1824', out: '#120d16' },
  },
  {
    id: 'rimeveil', name: 'Rimeveil', concept: 'A fox knight of the snowfields, trailing ribbons of frost, its paws gauntleted in ice.',
    el: 'frost', skel: 'biped', form: 'base',
    looks: { head: 'snout', ears: 'none', horns: 'none', crest: 'none', wings: 'none', tail: 'plume', feet: 'paws', coat: 'smooth', pattern: 'plain', twotone: 'none', eyes: 'round', iris: 'blue', mood: 'calm', girth: -0.5, height: 0.7, torso: 0.5 },
    pal: { base: '#e9f2fc', light: '#ffffff', dark: '#8ea6c9', accent: '#5fd3ff', glow: '#d6f6ff', limb: '#2f4f9e', out: '#1d2c55' },
  },
  {
    id: 'voltaris', name: 'Voltaris', concept: 'A storm raptor: midnight scales split by lightning, a crest of thunderbolts swept back from its skull.',
    el: 'spark', skel: 'biped', form: 'raptor',
    looks: { head: 'long', ears: 'none', horns: 'none', crest: 'none', wings: 'none', tail: 'none', feet: 'talons', coat: 'scaly', pattern: 'plain', twotone: 'none', eyes: 'slit', iris: 'gold', mood: 'fierce', girth: -0.3, height: 0.3 },
    pal: { base: '#2a3168', light: '#47529a', dark: '#171c42', accent: '#ffe03a', glow: '#fff8c4', limb: '#161a3c', out: '#0c0f26' },
  },
];

export const speciesDef = (id: string | undefined) => SPECIES.find(s => s.id === id);
