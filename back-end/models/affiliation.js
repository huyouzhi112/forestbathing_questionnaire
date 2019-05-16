var mongoose = require('mongoose')
var validator = require('validator')

var affiliationSchema = new mongoose.Schema({
  affiliationName: {
      type: String,
      required: true,
      unique: true
  }
})

module.exports = mongoose.model('Affiliation', affiliationSchema)
