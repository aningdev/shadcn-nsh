import { Avatar } from "@/components/ui/avatar";

/** A person in a row or a group: the initials follow the circle, so an overlap never cuts them. */
export function Face(props: { name: string; side?: number }) {
  const side = () => props.side ?? 28;
  return (
    <Avatar
      name={props.name}
      style={{ width: side(), height: side() }}
      fallbackClass={`text-[${Math.round(side() / 2.8)}px]`}
    />
  );
}
