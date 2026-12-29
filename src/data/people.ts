import type { Person, PersonId } from './types';

export const PEOPLE: Person[] = [
  { id: 'aditya', name: 'Aditya', initial: 'A', color: '#3b82f6', soft: '#dbeafe' },
  { id: 'priyanka', name: 'Priyanka', initial: 'P', color: '#ec4899', soft: '#fce7f3' },
  { id: 'anushka', name: 'Anushka', initial: 'A', color: '#22c55e', soft: '#dcfce7' },
];

export const PEOPLE_BY_ID: Record<PersonId, Person> = {
  aditya: PEOPLE[0],
  priyanka: PEOPLE[1],
  anushka: PEOPLE[2],
};
