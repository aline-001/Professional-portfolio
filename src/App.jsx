import React from 'react';
import Contact from './components/Contact';
import Demo from './components/Demo';
import { CV_DATA as cv } from './constants';

const CV_FILE = '/asimwe_aline_cv.pdf';
const Out = ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;

export default function App() {
  const [featured, ...rest] = cv.projects.filter((project) => project.title !== 'SmartAid Kit');
  const pictured = rest.filter((project) => project.image);
  const others = rest.filter((project) => !project.image);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <div className="wall">
        <header className="nav wrap">
          <a className="nav-name" href="#top">Aline Asimwe</a>
          <nav aria-label="Main">
            <a href="#work">Work</a>
            <a href="#experience">Experience</a>
            <a href="#contact">Contact</a>
          </nav>
        </header>
        <section className="hero wrap" id="top">
          <div className="hero-text">
            <h1>Hello, I’m Aline.</h1>
            <p>{cv.intro}</p>
            <div className="actions">
              <a className="button" href="#contact">Get in touch</a>
              <a className="button button-quiet" href={CV_FILE} download="Aline_Asimwe_CV.pdf">Download my CV</a>
            </div>
          </div>
          <img className="portrait" src="/aline.webp" width="1100" height="1386" alt="Aline Asimwe speaking into a microphone at an event, holding a notebook" />
        </section>
      </div>

      <main id="main">
        <section className="kit" id="work">
          <div className="wrap">
            <div className="kit-grid">
              <div>
                <h2>The kit that listens</h2>
                <p>In an emergency, people don’t speak clearly, and speech recognition makes mistakes. The SmartAid Kit still has to understand them, even offline.</p>
                <p>I wrote the logic that recognises 20 emergencies from 511 spoken phrases. When two are too close to call, it asks rather than guesses.</p>
                <p>I also chose the hardware and write the firmware in C on an ESP32-S3. This is the working prototype, built into a bag.</p>
              </div>
              <img src="/smartaid-prototype.jpg" width="600" height="992" loading="lazy" alt="The SmartAid Kit prototype: a speaker, an ESP32 board, buttons, status lights and a small screen wired on a breadboard inside a bag" />
            </div>
            <Demo />
          </div>
        </section>

        <section className="wrap section">
          <h2>More of my work</h2>
          <article className="feature">
            <img src="/mdg-shoe-laundry.jpg" width="1280" height="698" loading="lazy" alt="The MDG Shoe Laundry home page, showing a trainer before and after cleaning" />
            <div>
              <h3>{featured.title}</h3>
              <p>{featured.desc}</p>
              <p className="tech">{featured.tech.join(', ')}</p>
              <Out href={featured.link}>See the code on GitHub</Out>
            </div>
          </article>
          <ul className="gallery">
            {pictured.map((project) => (
              <li key={project.title}>
                <img src={project.image} width="1000" height="625" loading="lazy" alt={project.alt} />
                <h3>{project.title}</h3>
                <p>{project.desc}</p>
                <p className="tech">{project.tech.join(', ')}</p>
                {project.link && <Out href={project.link}>See the code on GitHub</Out>}
              </li>
            ))}
          </ul>
          <ul className="projects">
            {others.map((project) => (
              <li key={project.title}>
                <h3>{project.title}</h3>
                <div>
                  <p>{project.desc}</p>
                  <p className="tech">{project.tech.join(', ')}</p>
                </div>
                {project.link && <Out href={project.link}>Code<span className="sr"> for {project.title}</span></Out>}
              </li>
            ))}
          </ul>
        </section>

        <section className="about">
          <div className="wrap about-grid">
            <h2>How I got here</h2>
            <div>{cv.about.map((text) => <p key={text}>{text}</p>)}</div>
          </div>
        </section>

        <section className="wrap section" id="experience">
          <h2>Experience</h2>
          <ol className="timeline">
            {cv.experience.map((job) => (
              <li key={job.company}>
                <p className="when">{job.period}</p>
                <div>
                  <h3>{job.title}</h3>
                  <p className="where">{job.company}{job.program && `, ${job.program}`}</p>
                  <ul>{job.highlights.map((text) => <li key={text}>{text}</li>)}</ul>
                </div>
              </li>
            ))}
          </ol>

          <h2>Education and training</h2>
          <ol className="timeline">
            {cv.education.map((item) => (
              <li key={item.degree}>
                <p className="when">{item.period}</p>
                <div>
                  <h3>{item.degree}</h3>
                  <p className="where">{item.school}</p>
                  <ul>{item.highlights.map((text) => <li key={text}>{text}</li>)}</ul>
                </div>
              </li>
            ))}
            <li>
              <p className="when">Certificates</p>
              <ul>{cv.certificates.map((name) => <li key={name}>{name}</li>)}</ul>
            </li>
          </ol>

          <h2>What I work with</h2>
          <dl className="skills">
            {cv.skills.map((group) => (
              <div key={group.category}>
                <dt>{group.category}</dt>
                <dd>{group.items.join(', ')}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="voice">
          <div className="wrap voice-grid">
            <h2>Beyond the keyboard</h2>
            <img src="/cde-rwanda-panel.jpg" width="1500" height="1002" loading="lazy" alt="Four speakers on stage at a CDE Rwanda event, with Aline speaking on the right" />
            <ul>
              {cv.leadership.map((item) => (
                <li key={item.title}>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                  <p className="when">{item.period}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <Contact />
      </main>

      <footer className="wrap footer">
        <p>© {new Date().getFullYear()} {cv.name}</p>
        <p>
          <Out href={cv.linkedin}>LinkedIn</Out>
          <Out href={cv.github}>GitHub</Out>
          <Out href={cv.instagram}>Instagram</Out>
        </p>
      </footer>
    </>
  );
}
