import React, { useState } from 'react';
import { match, THRESHOLD } from '../matcher';

const EXAMPLES = ['My friend has a deep cut', 'She bernt her hand', 'He fainted and has a cut', 'This is an acute angle'];

function explain({ result, first, second }) {
  if (result === 'understood' && first.score === 1) {
    return [first.name, `It heard “${first.heard}”, which is a phrase it knows.`];
  }
  if (result === 'understood') {
    return [first.name, `It heard “${first.heard}” and worked out that you meant “${first.phrase}”.`];
  }
  if (result === 'unsure') {
    return [`${first.name} or ${second.name.toLowerCase()}?`, 'Both are about equally likely, so it asks you instead of guessing.'];
  }
  return ['No emergency found', 'Nothing was close enough, so it asks you to say it another way.'];
}

export default function Demo() {
  const [sentence, setSentence] = useState(EXAMPLES[1]);
  const outcome = match(sentence);
  const [title, reason] = explain(outcome);
  const percent = Math.round(outcome.first.score * 100);

  return (
    <div className="demo">
      <div>
      <label htmlFor="heard">Tell it what happened</label>
      <input id="heard" type="text" value={sentence} maxLength={120} autoComplete="off" onChange={(e) => setSentence(e.target.value)} />
      <div className="demo-examples">
        {EXAMPLES.map((example) => (
          <button key={example} type="button" aria-pressed={example === sentence} onClick={() => setSentence(example)}>{example}</button>
        ))}
      </div>
      </div>
      <div>
      <div className={`demo-result is-${outcome.result}`} aria-live="polite">
        <p className="demo-title">{title}</p>
        <p>{reason}</p>
      </div>
      <div className="meter" role="img" aria-label={`Best match ${percent}%. It needs ${THRESHOLD * 100}% to act.`}>
        <span className={`meter-fill is-${outcome.result}`} style={{ width: `${percent}%` }} />
        <span className="meter-mark" style={{ left: `${THRESHOLD * 100}%` }} />
      </div>
      <p className="demo-scale">Best match {percent}%. It needs {THRESHOLD * 100}% to act.</p>
      <p className="demo-note">A simplified web demo with six emergencies, not medical help. In a real emergency, call your local emergency number.</p>
      </div>
    </div>
  );
}
