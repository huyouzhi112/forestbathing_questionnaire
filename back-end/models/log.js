var mongoose = require('mongoose')

var logSchema = new mongoose.Schema({
    datetime:Date,
    activity:String,
    recievedDateTime:Date,
    log:Object,
    error:Object,
    ip_address:String
})

module.exports = mongoose.model('Log', logSchema)
