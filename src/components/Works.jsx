import React, { useEffect, useState } from 'react';
import { WORKS } from '../constants';

const Out = ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;

function linkText(href) {
  return new URL(href).hostname === 'github.com' ? 'See the code on GitHub' : 'Visit the project';
}

export default function Works() {
  // Shows the list saved from /admin, or the one in the code if there isn't one.
  const [works, setWorks] = useState(null);

  useEffect(() => {
    fetch('/api/works', { signal: AbortSignal.timeout(4000) })
      .then((response) => response.json())
      .then((result) => setWorks(result.works || WORKS))
      .catch(() => setWorks(WORKS));
  }, []);

  if (!works) return <div className="works-loading" aria-busy="true" />;

  const [featured, ...pictured] = works.filter((work) => work.image);
  const others = works.filter((work) => !work.image);

  return (
    <>
      {featured && (
        <article className="feature">
          <img src={featured.image} width="1280" height="698" loading="lazy" alt={featured.alt} />
          <div>
            <h3>{featured.title}</h3>
            <p>{featured.desc}</p>
            {featured.tech.length > 0 && <p className="tech">{featured.tech.join(', ')}</p>}
            {featured.link && <Out href={featured.link}>{linkText(featured.link)}</Out>}
          </div>
        </article>
      )}
      {pictured.length > 0 && (
        <ul className="gallery">
          {pictured.map((work) => (
            <li key={work.title}>
              <img src={work.image} width="1000" height="625" loading="lazy" alt={work.alt} />
              <h3>{work.title}</h3>
              <p>{work.desc}</p>
              {work.tech.length > 0 && <p className="tech">{work.tech.join(', ')}</p>}
              {work.link && <Out href={work.link}>{linkText(work.link)}</Out>}
            </li>
          ))}
        </ul>
      )}
      {others.length > 0 && (
        <ul className="projects">
          {others.map((work) => (
            <li key={work.title}>
              <h3>{work.title}</h3>
              <div>
                <p>{work.desc}</p>
                {work.tech.length > 0 && <p className="tech">{work.tech.join(', ')}</p>}
              </div>
              {work.link && <Out href={work.link}>View<span className="sr"> {work.title}</span></Out>}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
