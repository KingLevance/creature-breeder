import type { Skeleton } from '../genome';

/**
 * Body forms: distinct body shapes within a body plan. A form keeps its plan's way of moving (legs, walk, attacks)
 * but has its own silhouette. 'base' is the plan's plain shape and is recessive to every named form.
 */
export interface FormDef { id: string; skel: Skeleton; name: string }

export const FORMS: FormDef[] = [
  { id: 'canine', skel: 'quad', name: 'Canine' },
  { id: 'feline', skel: 'quad', name: 'Feline' },
  { id: 'ursine', skel: 'quad', name: 'Ursine' },
  { id: 'bovine', skel: 'quad', name: 'Bovine' },
  { id: 'longneck', skel: 'quad', name: 'Long-neck' },
  { id: 'simian', skel: 'biped', name: 'Simian' },
  { id: 'hopper', skel: 'biped', name: 'Hopper' },
  { id: 'waddler', skel: 'biped', name: 'Waddler' },
  { id: 'raptor', skel: 'biped', name: 'Raptor' },
  { id: 'owlish', skel: 'biped', name: 'Owlish' },
  { id: 'arachnid', skel: 'multi', name: 'Arachnid' },
  { id: 'formic', skel: 'multi', name: 'Formic' },
  { id: 'crawler', skel: 'multi', name: 'Crawler' },
  { id: 'crustacean', skel: 'multi', name: 'Crustacean' },
  { id: 'stinger', skel: 'multi', name: 'Stinger' },
  { id: 'hooded', skel: 'serpent', name: 'Hooded' },
  { id: 'burrower', skel: 'serpent', name: 'Burrower' },
  { id: 'slitherer', skel: 'serpent', name: 'Slitherer' },
  { id: 'glider', skel: 'aquatic', name: 'Glider' },
  { id: 'leviathan', skel: 'aquatic', name: 'Puffer' },
  { id: 'hunter', skel: 'aquatic', name: 'Hunter' },
  { id: 'jelly', skel: 'floater', name: 'Jelly' },
  { id: 'wisp', skel: 'floater', name: 'Wisp' },
  { id: 'orbiter', skel: 'floater', name: 'Orbiter' },
  { id: 'cloudlet', skel: 'floater', name: 'Cloudlet' },
];

export const formsOf = (s: Skeleton) => FORMS.filter(f => f.skel === s);
export const formDef = (id: string | undefined) => FORMS.find(f => f.id === id);
