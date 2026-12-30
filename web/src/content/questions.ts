/** On the page and, for search engines, in its structured data. */
export const QUESTIONS = [
  {
    question: 'Can a website recognize me without cookies?',
    answer:
      'Yes. It can combine details that your browser gives to every page, such as the graphics card, the fonts, the screen and the time zone, into a fingerprint. It can also save an ID outside of cookies or look at your IP address.',
  },
  {
    question: 'Does a private window stop fingerprinting?',
    answer:
      'Mostly not. A private window starts without your cookies and forgets the visit when you close it, but the site still sees the same browser and device. Some browsers, such as Safari and Firefox, protect you more in private windows.',
  },
  {
    question: 'Does a VPN hide my browser fingerprint?',
    answer:
      'No. A VPN changes the IP address that a site sees. The fingerprint comes from your browser and device, so it usually stays the same.',
  },
  {
    question: 'Can I delete my fingerprint?',
    answer:
      'Not the way you delete cookies. A site does not need to save a fingerprint in your browser: it can compute it again on every visit. It can change when you update the browser or change its settings.',
  },
  {
    question: 'What does Trace Lab do with my data?',
    answer:
      'The Browser check sends nothing and keeps only the hashes of your last check, short codes made from the values, in the browser until you close the tab. The Network check shows what our server sees and does not save it. Supercookies and Behavior start only after you agree. Supercookies saves a random ID in your browser; the browser sends it to our server, which does not store it. Behavior sends 50 numbers about the rhythm of your typing, mouse and scrolling when you press “Compare”. The server saves them with a random ID and the date for 14 days at most, and backups keep them for 7 more days. It also counts these requests by IP address for about a minute, to stop floods, and does not save the address. Your browser remembers this ID, so that you can delete the record earlier.',
  },
] as const;
