// Command Line In Depth: per-topic lab lookup.
(function () {
  const labs = window.GUIDED_LABS || {};
  window.TopicGuidedLabs = {
    getLab: function (slug) { return labs[slug] || null; },
    hasCuratedLab: function (slug) { return Boolean(labs[slug]); },
    getAllCuratedSlugs: function () { return Object.keys(labs); }
  };
})();
