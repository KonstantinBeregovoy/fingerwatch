import { Sections, Wrap } from 'bereg-ds/react';
import { useState } from 'react';
import styles from './App.module.css';
import { AboutSection } from './content/AboutSection';
import { CompanySection } from './content/CompanySection';
import { EntropySection } from './content/EntropySection';
import { ExtensionSection } from './content/ExtensionSection';
import { Footer } from './content/Footer';
import { Intro } from './content/Intro';
import { LinksSection } from './content/LinksSection';
import { ProtectionSection } from './content/ProtectionSection';
import { QuestionsSection } from './content/QuestionsSection';
import { Tabs } from './ds-candidates/Tabs';
import { AllTab } from './tabs/AllTab';
import { BehaviorTab } from './tabs/BehaviorTab';
import { BrowserTab } from './tabs/BrowserTab';
import { NetworkTab } from './tabs/NetworkTab';
import { SupercookiesTab } from './tabs/SupercookiesTab';

export function App() {
  // A new key resets a tab whose data is deleted on another one, together with
  // the consent.
  const [checksKey, setChecksKey] = useState(0);
  const [allKey, setAllKey] = useState(0);
  const resetAllTab = () => setAllKey((key) => key + 1);

  return (
    <>
      <header className="site-header">
        <Wrap>
          <span className="brand">Trace Lab</span>
        </Wrap>
      </header>
      <main className={styles.main}>
        <Wrap>
          <Intro />
          <Tabs
            label="Fingerprinting checks"
            items={[
              { id: 'browser', label: 'Browser', content: <BrowserTab /> },
              { id: 'network', label: 'Network', content: <NetworkTab /> },
              {
                id: 'supercookies',
                label: 'Supercookies',
                content: (
                  <SupercookiesTab key={checksKey} onDelete={resetAllTab} />
                ),
              },
              {
                id: 'behavior',
                label: 'Behavior',
                content: <BehaviorTab key={checksKey} onDelete={resetAllTab} />,
              },
              {
                id: 'all',
                label: 'Check all',
                content: (
                  <AllTab
                    key={allKey}
                    onDelete={() => setChecksKey((key) => key + 1)}
                  />
                ),
              },
            ]}
          />
          <Sections className={styles.sections}>
            <AboutSection />
            <EntropySection />
            <ProtectionSection />
            <ExtensionSection />
            <QuestionsSection />
            <CompanySection />
            <LinksSection />
          </Sections>
        </Wrap>
      </main>
      <Footer />
    </>
  );
}
