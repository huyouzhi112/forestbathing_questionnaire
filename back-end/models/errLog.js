var mongoose = require('mongoose')

var errorLogSchema = new mongoose.Schema({
    datetime:Date,
    error:Object
})

module.exports = mongoose.model('ErrorLog', errorLogSchema)
