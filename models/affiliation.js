var mongoose = require('mongoose')
var validator = require('validator')

var affiliationSchema = new mongoose.Schema({
  affiliationName: {
      type: String,
      required: true
  },
  address: String,
  num_of_units: Number,
  num_of_ppl_dementia: Number,
  userIDs: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }]
})

module.exports = mongoose.model('Affiliation', affiliationSchema)
