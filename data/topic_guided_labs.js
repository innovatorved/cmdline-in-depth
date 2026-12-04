// Command Line In Depth: per-topic lab lookup (data/guided_labs.js loads on demand).
(function () {
  const labs = () => window.GUIDED_LABS || {};
  window.TopicGuidedLabs = {
    getLab: function (slug) { return Object.prototype.hasOwnProperty.call(labs(), slug) ? labs()[slug] : null; },
    hasCuratedLab: function (slug) { return Boolean(this.getLab(slug)); },
    getAllCuratedSlugs: function () { return Object.keys(labs()); }
  };
})();
