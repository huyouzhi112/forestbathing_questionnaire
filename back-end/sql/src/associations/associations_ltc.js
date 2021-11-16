const tagme_ltc = require('../models/cognitive_centivizer_research/studies/ltc/tagme_ltc');
const tagme_ltc_trials = require('../models/cognitive_centivizer_research/studies/ltc/tagme_ltc_trials');

tagme_ltc.hasMany(tagme_ltc_trials);
tagme_ltc_trials.belongsTo(tagme_ltc);