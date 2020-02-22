module.exports = () => {
    const CognitiveCentivizer = require('../src/models/session_models/Cognitive_Centivizer/cognitive_centivizer')
    const Interaction = require('../src/models/session_models/Cognitive_Centivizer/interaction')
    const Staff = require("../src/models/long_term_care_models/staff")
    const Resident = require("../src/models/long_term_care_models/resident")
    const Researcher = require("../src/models/long_term_care_models/researcher")
    const LinkedAccount = require("../src/models/long_term_care_models/linked_accounts")
    const System = require("../src/models/long_term_care_models/system")
    const Group = require("../src/models/long_term_care_models/group")
    const Affiliation = require("../src/models/long_term_care_models/affiliation")
    const Triggers= require('../src/models/session_models/Cognitive_Centivizer/cognitive_centivizer_trigger')
    // const GroupRelation = require("../src/models/group_relations")
    // const LinkRelation = require('../src/models/linked_users_relations')


    // Cognitive Centivizer Relations
    // Missing user/resident to cognitive centivizer relation, using guest_id for now
    Interaction.hasMany(Triggers)
    Triggers.belongsTo(Interaction)
    CognitiveCentivizer.hasMany(Triggers)
    Triggers.belongsTo(CognitiveCentivizer)
    CognitiveCentivizer.hasMany(Interaction)
    Interaction.belongsTo(CognitiveCentivizer)


    // Affiliation Relationships
    Affiliation.hasMany(Resident)
    Resident.belongsTo(Affiliation)
    Affiliation.hasMany(Staff)
    Staff.belongsTo(Affiliation)
    Affiliation.hasMany(LinkedAccount)
    LinkedAccount.belongsTo(Affiliation)
    Affiliation.hasMany(Group)
    Group.belongsTo(Affiliation)
    Group.belongsToMany(Resident,{through:"GroupResident"})
    Resident.belongsToMany(Group,{through:"GroupResident"})
    Group.belongsToMany(Staff,{through:"GroupStaff"})
    Staff.belongsToMany(Group,{through:"GroupStaff"})
    LinkedAccount.belongsToMany(Resident,{through:"LinkedAccountResident"})
    Resident.belongsToMany(LinkedAccount,{through:"LinkedAccountResident"})
    // How to ensure that affiliation cannot be deleted if there are existings residents
}