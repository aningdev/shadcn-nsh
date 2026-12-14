// The inbox's sample data. A real app fetches its messages (`fetch`, with the `network`
// capability in `nsh.json`) and keeps this shape; the screens read only the store.

/** One message of the inbox. */
export type Message = {
  id: number;
  from: string;
  subject: string;
  /** When it came, as the list shows it. */
  time: string;
  body: string;
  unread: boolean;
  starred: boolean;
  archived: boolean;
};

/** The messages the app starts with. */
export const SAMPLE_MESSAGES: readonly Message[] = [
  {
    id: 1,
    from: "Maya Chen",
    subject: "Design review on Thursday",
    time: "9:41",
    body: "The review moved to Thursday at 10. Could you look at the empty states before then?",
    unread: true,
    starred: false,
    archived: false,
  },
  {
    id: 2,
    from: "Lucas Moreau",
    subject: "Release notes",
    time: "8:15",
    body: "The draft notes are in the shared folder. Split views and size classes are in; the rest is fixes.",
    unread: true,
    starred: true,
    archived: false,
  },
  {
    id: 3,
    from: "Aiko Tanaka",
    subject: "Lunch next week?",
    time: "Yesterday",
    body: "I'll be in town from Tuesday. Wednesday works best for me, anywhere near the office.",
    unread: false,
    starred: false,
    archived: false,
  },
  {
    id: 4,
    from: "Jonas Berg",
    subject: "Conference badges",
    time: "Mon",
    body: "Your badge is at the front desk. The talks start at nine in hall B.",
    unread: false,
    starred: false,
    archived: false,
  },
];
