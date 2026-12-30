import React from 'react';

export default function Skills({ skills, darkMode }) {
  return (
    <div className="py-10">
      <h3 className={`text-2xl font-bold mb-8 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
        Technical Stack
      </h3>
      <div className="grid md:grid-cols-2 gap-4 md:gap-8">
        {skills.map((group) => (
          <div
            key={group.category}
            className={`p-6 rounded-xl border ${darkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'}`}
          >
            <h4 className="text-blue-500 font-bold text-sm mb-4">{group.category}</h4>
            <ul className="flex flex-wrap gap-2">
              {group.items.map((skill) => (
                <li
                  key={skill}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium ${darkMode ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-800'}`}
                >
                  {skill}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
