import { Section } from 'bereg-ds/react';
import { QUESTIONS } from './questions';

export function QuestionsSection() {
  return (
    <Section id="questions-heading" title="Questions and answers">
      <div className="prose">
        {QUESTIONS.map(({ question, answer }) => (
          <div key={question}>
            <h3>{question}</h3>
            <p>{answer}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}
