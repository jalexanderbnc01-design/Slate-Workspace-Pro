import React, { useState } from 'react';

/** The approved Task Manager HTML owns task-specific markup and interactions. */

const STORE_KEY = 'tm-v1';

interface SampleState {
  present: boolean;
  hidden: boolean;
}

const readStore = (): any => {
  try {
    return JSON.parse(window.localStorage.getItem(STORE_KEY) || 'null');
  } catch {
    return null;
  }
};

// Sample records are hidden by default. The page reads this flag on load; only an explicit "Show" sets it.
const VISIBLE_KEY = 'tm-sample-visible';
const sampleHiddenFlag = () => window.localStorage.getItem(VISIBLE_KEY) !== '1';

// The notice is always present so the user can see that sample records exist and where they went.
const sampleStateFrom = (_store: any): SampleState => ({ present: true, hidden: sampleHiddenFlag() });

const writeStore = (store: any) => window.localStorage.setItem(STORE_KEY, JSON.stringify(store));

/** Hiding keeps sample records in the store (sampleStash). Showing merges them back. Nothing is deleted. */
const setSampleHidden = (hidden: boolean) => {
  let store = readStore();
  if (!store) {
    if (!hidden) return; // Sample seed is already showing.
    // No store yet: the seed has not been saved. Store an empty, hidden workspace.
    writeStore({ projects: [], tasks: [], log: [], notes: {}, sampleHidden: true });
    return;
  }
  if (!hidden && !store.sampleStash && !(store.projects || []).length && !(store.tasks || []).length) {
    // Nothing stashed and nothing else stored: drop the empty store so the seed loads again.
    window.localStorage.removeItem(STORE_KEY);
    return;
  }
  store.sampleHidden = hidden;
  if (!hidden && store.sampleStash) {
    const stash = store.sampleStash;
    const ids = new Set((store.projects || []).map((project: any) => project.id));
    store.projects = [...(store.projects || []), ...(stash.projects || []).filter((project: any) => !ids.has(project.id))];
    store.tasks = [...(store.tasks || []), ...(stash.tasks || [])];
    store.log = [...(store.log || []), ...(stash.log || [])];
    delete store.sampleStash;
  }
  writeStore(store);
};

export const HorizonTaskManagerView: React.FC = () => {
  const [sample, setSample] = useState<SampleState>(() => sampleStateFrom(readStore()));
  const [frameKey, setFrameKey] = useState(0);

  const toggle = () => {
    const nextHidden = !sample.hidden;
    window.localStorage.setItem(VISIBLE_KEY, nextHidden ? '0' : '1');
    setSampleHidden(nextHidden);
    setSample(sampleStateFrom(readStore()));
    // Reload the frame so its load-time reader applies the new sample state.
    setFrameKey((key) => key + 1);
  };

  return (
    <section className="horizonTaskManagerSurface" aria-label="Task Manager">
      {sample.present && (
        <div className="horizonSampleNotice" role="status">
          <span>
            {sample.hidden
              ? 'Sample projects are hidden. They are kept in storage and are not part of your records.'
              : 'Sample projects are showing. They are demonstration data, not your records.'}
          </span>
          <button type="button" onClick={toggle}>{sample.hidden ? 'Show sample data' : 'Hide sample data'}</button>
        </div>
      )}
      <iframe
        key={frameKey}
        className="horizonTaskManagerFrame"
        title="Task Manager"
        src="/apps/habit-tracker/task-manager.html"
      />
    </section>
  );
};
