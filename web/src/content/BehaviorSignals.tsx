import { CardList } from './CardList';

const SIGNALS = [
  {
    title: 'Typing',
    text: 'How long you hold each key and how much time passes before you press the next one.',
  },
  {
    title: 'Mouse',
    text: 'How fast the pointer moves, how sharply it speeds up and slows down, and how much that changes.',
  },
  {
    title: 'Scrolling',
    text: 'How far the page moves at a time and how fast. It depends on your hand and on the device: a wheel, a touchpad or a touchscreen.',
  },
  {
    title: 'Comparison',
    text: 'The measurements become 50 numbers: how far each of them is from a typical person. The server compares their pattern with the saved ones. This is called cosine similarity.',
  },
];

/** What the Behavior tab measures. */
export function BehaviorSignals() {
  return <CardList heading="What the check measures" items={SIGNALS} />;
}
