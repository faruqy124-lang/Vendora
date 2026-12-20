const DATA_SYNC_EVENT = "vendora:data-sync";

export const publishDataChange = (topics, source = null, change = null) => {
  const changedTopics = Array.isArray(topics) ? topics : [topics];
  window.dispatchEvent(
    new CustomEvent(DATA_SYNC_EVENT, {
      detail: { topics: changedTopics, source, change },
    }),
  );
};

export const subscribeDataChanges = (topics, callback) => {
  const watchedTopics = new Set(Array.isArray(topics) ? topics : [topics]);
  const handler = (event) => {
    const changedTopics = event.detail?.topics || [];
    if (changedTopics.some((topic) => watchedTopics.has(topic))) {
      callback(event.detail);
    }
  };

  window.addEventListener(DATA_SYNC_EVENT, handler);
  return () => window.removeEventListener(DATA_SYNC_EVENT, handler);
};
