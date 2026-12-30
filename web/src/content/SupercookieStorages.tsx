import { CardList } from './CardList';

const STORAGES = [
  {
    title: 'localStorage',
    text: 'A simple storage that every site has. Sites keep settings there, but an ID fits too. It has no expiry date, but some browsers, such as Safari, can delete it if you do not come back.',
  },
  {
    title: 'IndexedDB',
    text: 'A database inside the browser, made for large data. An ID there is harder to notice than a cookie.',
  },
  {
    title: 'Cache API',
    text: 'A storage for files, made so that sites can work offline. A page can put its own text there instead of a file, and that text can be an ID.',
  },
  {
    title: 'Cache (ETag)',
    text: 'The browser keeps a copy of an image together with a version label, the ETag. When it asks for the image again, it sends the label back. If the label is unique, it works as an ID.',
  },
];

/** How each storage of the Supercookies tab works. */
export function SupercookieStorages() {
  return <CardList heading="How each storage works" items={STORAGES} />;
}
