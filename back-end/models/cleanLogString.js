var mongoose = require('mongoose')

var cleanLogStringSchema = new mongoose.Schema({
    log:String
})

module.exports = mongoose.model('CleanLogString', cleanLogStringSchema)
