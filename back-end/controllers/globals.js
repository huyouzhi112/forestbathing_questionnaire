// users
const EPAU = require("../sql/src/models/external_paying_autonomous_user")
const ENPAU = require("../sql/src/models/external_non_paying_autonomous_user")
const Resident = require("../sql/src/models/long_term_care_models/resident")
exports.hamUser = "hamUser"
exports.brpUser = "braintaggerResearcherUsers"
exports.researcher = "cognitiveresearcher"
exports.EPAU = "EPAU"
exports.ENPAU = "ENPAU"
exports.resident = "resident"
exports.admin = "admin"
exports.staff = "staff"
exports.system = "system"
exports.centivizerpeople = "centivizerpeople"
exports.group = "group"
exports.affiliation  = "affiliation"
exports.privacy_policy_private = "private"
exports.privacy_policy_friends = "shown to friends"
exports.privacy_policy_family = "shown to family"
exports.privacy_policy_friends_and_family = "shown to friends and family"
exports.privacy_policy_public = "public"
exports.battle_ship = {
    user : "battleShipUser",
    admin : "battleShipAdmin"
}

exports.peddleToDistanceMultiplier = 10;//3.14 * 0.25; // In meters
exports.physical_unit_status_returned = "Returned"
exports.physical_unit_status_renter_awaiting_receival = "Awaiting Receival"
exports.physical_unit_status_being_rented = "Being Rented"
exports.physical_unit_status_awaiting_return = "Awaiting Return"

exports.DATABASE_USER_TABLES = [EPAU, ENPAU, Resident]

exports.REQUEST_STATUS_PENDING = "PENDING"
