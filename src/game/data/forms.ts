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
];

export const formsOf = (s: Skeleton) => FORMS.filter(f => f.skel === s);
export const formDef = (id: string | undefined) => FORMS.find(f => f.id === id);
