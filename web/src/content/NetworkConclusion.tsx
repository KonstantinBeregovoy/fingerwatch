import type { NetworkInfo } from '../../../worker/src/networkInfo';
import { formatList } from '../lib/formatList';
import { getLanguages } from '../network/getLanguages';

interface NetworkConclusionProps {
  info: NetworkInfo;
  /** What changed since the last check. `undefined`: this is the first one. */
  changed?: readonly string[];
}

/** The result of the Network check in plain words. */
export function NetworkConclusion({ info, changed }: NetworkConclusionProps) {
  const headers = new Map(info.headers);
  const languages = getLanguages(headers.get('accept-language') ?? '');

  return (
    <div className="prose">
      <h4 className="text-h3">What this means</h4>
      <p>
        Every site gets this data with each request. It can use it to try to
        recognize you without cookies.
      </p>
      <ul>
        {info.country === 'T1' ? (
          <li>
            <strong>Your IP address</strong> belongs to the Tor network. It does
            not show your provider or where you are.
          </li>
        ) : (
          info.ip && (
            <li>
              <strong>Your IP address</strong> is the strongest trace here. It
              shows your provider and roughly where you are. A private window
              usually does not hide it. A VPN or another network changes it.
            </li>
          )
        )}
        {languages.length > 0 && (
          <li>
            <strong>Your languages</strong> ({languages.join(', ')}): the rarer
            the set, the more you stand out.
          </li>
        )}
        {headers.has('user-agent') && (
          <li>
            <strong>Your browser and system</strong>: many people have the same,
            so this alone says little.
          </li>
        )}
        {headers.get('sec-gpc') === '1' ? (
          <li>
            <strong>Global Privacy Control</strong> is on: your browser asks
            sites not to sell or share your data. Some laws, such as the one in
            California, require many companies to respect it for the people they
            protect. It blocks nothing by itself.
          </li>
        ) : (
          <li>
            <strong>Global Privacy Control</strong> is off or not supported. It
            is a way to ask every site not to sell or share your data.
          </li>
        )}
      </ul>
      <p>
        {changed === undefined
          ? 'Run the check again, for example with a VPN or in another network, to see what changes.'
          : changed.length === 0
            ? 'Nothing changed since your last check, so a site could guess that both requests came from you.'
            : `Changed since your last check: ${formatList(changed)}. The rest stayed the same.`}
      </p>
    </div>
  );
}
