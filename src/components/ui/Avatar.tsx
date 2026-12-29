import type { Person } from '../../data/types';

interface AvatarProps {
  person: Person;
  size?: number;
  ring?: boolean;
}

export function Avatar({ person, size = 32, ring = false }: AvatarProps) {
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full font-heading font-semibold text-white ${
        ring ? 'ring-2 ring-white' : ''
      }`}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.42,
        backgroundColor: person.color,
      }}
      title={person.name}
    >
      {person.initial}
    </div>
  );
}
