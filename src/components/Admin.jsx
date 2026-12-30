import React, { useState } from 'react';
import { WORKS } from '../constants';

const EMPTY = { title: '', desc: '', tech: [], link: '', image: '', alt: '' };

function encode(password) {
  return btoa(String.fromCharCode(...new TextEncoder().encode(password)));
}

async function ask(password, { query = '', ...options } = {}) {
  let response;
  try {
    response = await fetch(`/api/works${query}`, { ...options, headers: { Authorization: `Bearer ${encode(password)}` } });
  } catch {
    throw new Error('No connection. Check your internet and try again.');
  }
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || 'Something went wrong. Try again.');
  return result;
}

// Phone photos are often too big to send, so make them smaller first.
async function shrink(file) {
  let picture;
  try {
    picture = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    throw new Error('This picture can’t be opened. Use a JPG or PNG.');
  }
  const scale = Math.min(1, 1600 / Math.max(picture.width, picture.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  const context = canvas.getContext('2d');
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(picture, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => { canvas.toBlob(resolve, 'image/jpeg', 0.86); });
}

function Editor({ work, busy, onSave, onCancel, onUpload }) {
  const [draft, setDraft] = useState({ ...EMPTY, ...work, tech: (work.tech || []).join(', ') });
  const change = (e) => setDraft((old) => ({ ...old, [e.target.name]: e.target.value }));

  const pick = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    const url = await onUpload(file);
    if (url) setDraft((old) => ({ ...old, image: url }));
  };

  const submit = (e) => {
    e.preventDefault();
    onSave({ ...draft, tech: draft.tech.split(',').map((name) => name.trim()).filter(Boolean) });
  };

  return (
    <form className="editor" onSubmit={submit}>
      <h1>{work.title ? `Edit ${work.title}` : 'Add a work'}</h1>
      <div className="field">
        <label htmlFor="picture">Picture</label>
        {draft.image ? <img src={draft.image} alt="" /> : <p>No picture yet. Wide pictures look best.</p>}
        <input id="picture" type="file" accept="image/*" onChange={pick} disabled={busy} />
        {draft.image && <button type="button" className="plain" onClick={() => setDraft((old) => ({ ...old, image: '', alt: '' }))}>Remove picture</button>}
      </div>
      {draft.image && (
        <div className="field">
          <label htmlFor="alt">What the picture shows</label>
          <input id="alt" name="alt" value={draft.alt} onChange={change} maxLength={200} />
          <p>Read aloud to visitors who can’t see it.</p>
        </div>
      )}
      <div className="field"><label htmlFor="title">Name</label><input id="title" name="title" value={draft.title} onChange={change} maxLength={80} required /></div>
      <div className="field"><label htmlFor="desc">What it does</label><textarea id="desc" name="desc" rows="4" value={draft.desc} onChange={change} maxLength={600} required /></div>
      <div className="field"><label htmlFor="tech">Tools you used, with commas between them</label><input id="tech" name="tech" value={draft.tech} onChange={change} /></div>
      <div className="field"><label htmlFor="link">Link to the code or website (optional)</label><input id="link" name="link" type="url" placeholder="https://" value={draft.link} onChange={change} /></div>
      <div className="actions">
        <button className="button" type="submit" disabled={busy}>{busy ? 'Please wait' : 'Save'}</button>
        <button className="button button-quiet" type="button" onClick={onCancel} disabled={busy}>Cancel</button>
      </div>
    </form>
  );
}

export default function Admin() {
  const [password, setPassword] = useState('');
  const [works, setWorks] = useState(null);
  const [editing, setEditing] = useState(null); // index of the work, or -1 for a new one
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState(null);

  const run = async (task) => {
    setBusy(true);
    setNote(null);
    try {
      return await task();
    } catch (error) {
      setNote({ bad: true, text: error.message });
      return null;
    } finally {
      setBusy(false);
    }
  };

  const open = (e) => {
    e.preventDefault();
    run(async () => {
      const result = await ask(password, { query: '?admin' });
      setWorks(result.works || WORKS);
    });
  };

  const save = (next, message) => run(async () => {
    const result = await ask(password, { method: 'PUT', body: JSON.stringify({ works: next }) });
    setWorks(result.works);
    setEditing(null);
    setNote({ text: `${message} Your site shows it within a minute.` });
    window.scrollTo(0, 0);
  });

  const upload = (file) => run(async () => (await ask(password, { method: 'POST', body: await shrink(file) })).url);

  const saveOne = (work) => {
    const next = editing === -1 ? [work, ...works] : works.map((old, i) => (i === editing ? work : old));
    save(next, `${work.title} is saved.`);
  };

  const move = (from, to) => {
    const next = [...works];
    next.splice(to, 0, ...next.splice(from, 1));
    save(next, 'The order is saved.');
  };

  const remove = (index) => {
    if (window.confirm(`Delete ${works[index].title} from your site? This can’t be undone.`)) {
      save(works.filter((_, i) => i !== index), 'The work is deleted.');
    }
  };

  const notice = note && <p className={`notice ${note.bad ? 'notice-bad' : ''}`} role={note.bad ? 'alert' : 'status'}>{note.text}</p>;

  if (!works) {
    return (
      <main className="admin">
        <form onSubmit={open}>
          <h1>Edit my works</h1>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <div className="actions"><button className="button" disabled={busy}>{busy ? 'Opening' : 'Open'}</button></div>
          {notice}
        </form>
      </main>
    );
  }

  if (editing !== null) {
    return (
      <main className="admin">
        {notice}
        <Editor work={works[editing] || EMPTY} busy={busy} onSave={saveOne} onUpload={upload} onCancel={() => { setEditing(null); setNote(null); }} />
      </main>
    );
  }

  return (
    <main className="admin">
      <h1>My works</h1>
      <p>The first work with a picture is shown largest. Works without a picture go in the list below the others.</p>
      <div className="actions">
        <button className="button" onClick={() => { setEditing(-1); setNote(null); }}>Add a work</button>
        <a className="button button-quiet" href="/" target="_blank" rel="noopener noreferrer">See my site</a>
      </div>
      {notice}
      <ul className="works">
        {works.map((work, i) => (
          <li key={`${work.title}-${i}`}>
            {work.image ? <img src={work.image} alt="" /> : <span className="no-picture">No picture</span>}
            <h2>{work.title}</h2>
            <div className="tools">
              <button className="plain" disabled={busy} onClick={() => { setEditing(i); setNote(null); }}>{work.image ? 'Edit' : 'Add picture'}<span className="sr"> for {work.title}</span></button>
              <button className="plain" disabled={busy || i === 0} onClick={() => move(i, i - 1)}>Move up<span className="sr"> {work.title}</span></button>
              <button className="plain" disabled={busy || i === works.length - 1} onClick={() => move(i, i + 1)}>Move down<span className="sr"> {work.title}</span></button>
              <button className="plain" disabled={busy} onClick={() => remove(i)}>Delete<span className="sr"> {work.title}</span></button>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
