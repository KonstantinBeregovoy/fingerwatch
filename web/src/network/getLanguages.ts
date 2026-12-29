/** Language codes from an `accept-language` header, without the weights. */
export function getLanguages(header: string): string[] {
  return header
    .split(',')
    .map((part) => part.split(';')[0].trim())
    .filter((language) => language !== '');
}
