module.exports = () => {
    const CognitiveCentivizer = require('../src/models/session_models/Cognitive_Centivizer/cognitive_centivizer')
    const Interaction = require('../src/models/session_models/Cognitive_Centivizer/interaction')
    const Staff = require("../src/models/long_term_care_models/staff")
    const Resident = require("../src/models/long_term_care_models/resident")
    const Admin = require("../src/models/long_term_care_models/admin")

    const Researcher = require("../src/models/long_term_care_models/researcher")
    const LinkedAccount = require("../src/models/long_term_care_models/linked_accounts")
    const System = require("../src/models/long_term_care_models/system")
    const Group = require("../src/models/long_term_care_models/group")
    const Affiliation = require("../src/models/long_term_care_models/affiliation")
    const Triggers= require('../src/models/session_models/Cognitive_Centivizer/cognitive_centivizer_trigger')
    const PhysicalCentivizer = require('../src/models/session_models/Physical_Centivizer/physical_centivizer')
    const PhysicalCentivizerVideo = require('../src/models/session_models/Physical_Centivizer/physical_centivizer_video_info')
    const PhysicalCentivizerEvent = require('../src/models/session_models/Physical_Centivizer/physical_centivizer_event')
    const VirtualReality = require("../src/models/session_models/Virtual_Reality_Centivizer/VirtualReality")
    const VirtualRealityTimestamp = require("../src/models/session_models/Virtual_Reality_Centivizer/VirtualRealityTimestamp")
    const ExperientialCentivizer = require("../src/models/session_models/Experiential_Centivizer/experiential_centivizer")
    const ExperientialCentivizerNPC = require("../src/models/session_models/Experiential_Centivizer/experiential_centivizer_npc")
    const ExperientialCentivizerTimestamp = require("../src/models/session_models/Experiential_Centivizer/experiential_centivizer_timestamp")
    const ExperientialCentivizerSpeedReport = require("../src/models/session_models/Experiential_Centivizer/experiential_centivizer_speed_report")
    // const GroupRelation = require("../src/models/group_relations")
    // const LinkRelation = require('../src/models/linked_users_relations')


    // Cog Cen
    /* Missing user/resident to cognitive centivizer relation, using guest_id for now
    // Cog Cen
    // Interaction.hasMany(Triggers)
    // Triggers.belongsTo(Interaction)*/
    CognitiveCentivizer.hasMany(Triggers)
    Triggers.belongsTo(CognitiveCentivizer)
    CognitiveCentivizer.hasMany(Interaction)
    Interaction.belongsTo(CognitiveCentivizer)
    // Phy Cen
    PhysicalCentivizer.hasMany(PhysicalCentivizerVideo)
    PhysicalCentivizerVideo.belongsTo(PhysicalCentivizer)
    PhysicalCentivizer.hasMany(PhysicalCentivizerEvent)
    PhysicalCentivizerEvent.belongsTo(PhysicalCentivizer)
    // Exp Cen
    ExperientialCentivizer.hasMany(ExperientialCentivizerNPC)
    ExperientialCentivizerNPC.belongsTo(ExperientialCentivizer)
    ExperientialCentivizer.hasMany(ExperientialCentivizerTimestamp)
    ExperientialCentivizerTimestamp.belongsTo(ExperientialCentivizer)
    ExperientialCentivizer.hasMany(ExperientialCentivizerSpeedReport)
    ExperientialCentivizerSpeedReport.belongsTo(ExperientialCentivizer)
    // Virtual Reality
    VirtualReality.hasMany(VirtualRealityTimestamp)
    VirtualRealityTimestamp.belongsTo(VirtualReality)
    // Affiliation Relationships
    Affiliation.hasMany(Admin)
    Admin.belongsTo(Affiliation)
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