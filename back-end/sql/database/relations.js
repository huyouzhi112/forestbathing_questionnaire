"use strict";

module.exports = () => {
  const CognitiveCentivizer = require('../src/models/session_models/Cognitive_Centivizer/cognitive_centivizer')
  const Interaction = require('../src/models/session_models/Cognitive_Centivizer/interaction')
  const Staff = require("../src/models/long_term_care_models/staff")
  const Resident = require("../src/models/long_term_care_models/resident")
  const User = require("../src/models/long_term_care_models/user")
  const Admin = require("../src/models/long_term_care_models/admin")
  // const Researcher = require("../src/models/long_term_care_models/notusingresearcher")
  const LinkedAccount = require("../src/models/long_term_care_models/linked_accounts")
  const System = require("../src/models/long_term_care_models/system")
  const EP = require("../src/models/external_player")
  const EPAU = require("../src/models/external_paying_autonomous_user")
  const ENPAU = require("../src/models/external_non_paying_autonomous_user")

  //Units
  const AffiliationUnit = require("../src/models/long_term_care_models/affiliation_unit")
  const AffiliationUnitHistory = require("../src/models/long_term_care_models/affiliation_unit_history")

  const ExternalUnit = require("../src/models/external_unit")
  const ExternalUnitHistory = require("../src/models/external_unit_history")

  const FamilyGroup = require("../src/models/family_group")
  const FamilyGroupJunctions = require("../src/models/family_group_junctions")
  const Group = require("../src/models/long_term_care_models/group")
  const Affiliation = require("../src/models/long_term_care_models/affiliation")

  const Triggers = require('../src/models/session_models/Cognitive_Centivizer/cognitive_centivizer_trigger')
  const PhysicalCentivizer = require('../src/models/session_models/Physical_Centivizer/physical_centivizer')
  const PhysicalCentivizerVideo = require('../src/models/session_models/Physical_Centivizer/physical_centivizer_video_info')
  const PhysicalCentivizerEvent = require('../src/models/session_models/Physical_Centivizer/physical_centivizer_event')
  const VirtualReality = require("../src/models/session_models/Virtual_Reality_Centivizer/VirtualReality")
  const VirtualRealityTimestamp = require("../src/models/session_models/Virtual_Reality_Centivizer/VirtualRealityTimestamp")
  const ExperientialCentivizer = require("../src/models/session_models/Experiential_Centivizer/experiential_centivizer")
  const ExperientialCentivizerNPC = require("../src/models/session_models/Experiential_Centivizer/experiential_centivizer_npc")
  const ExperientialCentivizerTimestamp = require("../src/models/session_models/Experiential_Centivizer/experiential_centivizer_timestamp")
  const ExperientialCentivizerSpeedReport = require("../src/models/session_models/Experiential_Centivizer/experiential_centivizer_speed_report")

  // const LinkedAccountResident = require('../src/models/LinkedAccountResident')
  const cognitiveStudy = require("../src/models/cognitive_centivizer_research/cognitiveStudy")
  const cognitiveResearcherRole = require("../src/models/cognitive_centivizer_research/cognitiveResearcherRole")
  const cognitiveParticipant = require("../src/models/cognitive_centivizer_research/participant")
  const cognitiveResearcher = require("../src/models/cognitive_centivizer_research/researcher")
  const tagmeQuick = require("../src/models/cognitive_centivizer_research/tagme-quick")
  const tagmeWhere = require("../src/models/cognitive_centivizer_research/tagme-where")
  const tagmeBigger = require("../src/models/cognitive_centivizer_research/tagme-bigger")
  cognitiveStudy.belongsToMany(cognitiveResearcher, { through: cognitiveResearcherRole })
  cognitiveResearcher.belongsToMany(cognitiveStudy, { through: cognitiveResearcherRole })
  // cognitiveParticipant.hasMany(tagmeQuick)
  // cognitiveParticipant.hasMany(tagmeBigger)
  // cognitiveParticipant.hasMany(tagmeWhere)
  // tagmeQuick.belongsTo(cognitiveParticipant,{as:'participant'})
  // tagmeBigger.belongsTo(cognitiveParticipant,{as:'participant'})
  // tagmeWhere.belongsTo(cognitiveParticipant,{as:'participant'})
  const streaming_code = require('../src/models/streaming_enpau_code')
  EPAU.hasMany(streaming_code)
  streaming_code.belongsTo(EPAU)
  ENPAU.hasOne(streaming_code)
  streaming_code.belongsTo(ENPAU)

  const Request = require('../src/models/request')
  const AffiliationRequest = require('../src/models/long_term_care_models/affiliation_request')
  const FamilyGroupRequest = require("../src/models/family_group_request")
  const Notification = require("../src/models/notification")

  Admin.hasMany(Request)
  LinkedAccount.hasMany(Request)
  Request.belongsTo(Admin)
  Request.belongsTo(LinkedAccount)
  // Admin.belongsToMany(LinkedAccount,{through:Request, as:"LinkedAccountWithRequests"})
  // LinkedAccount.belongsToMany(Admin,{through:Request, as:"AdminWithRequests"})
  // LinkedAccount.hasMany(Admin,{through:Request})
  // Admin.belongsToMany(LinkedAccount, {through:Request})
  // Admin.hasMany(LinkedAccount,{as:'Requests', through:Request, foreignKey:'id'})
  // LinkedAccount.hasMany(Admin,{through:Request,})
  // Single player Relationships
  // Cognitive centivizer
  Resident.hasMany(CognitiveCentivizer)
  CognitiveCentivizer.belongsTo(Resident)
  /*
      User.hasMany(CognitiveCentivizer)
      CognitiveCentivizer.belongsTo(User)
  */

  // Physical centivizer
  Resident.hasMany(PhysicalCentivizer)
  PhysicalCentivizer.belongsTo(Resident)
  /*
      User.hasMany(PhysicalCentivizer)
      PhysicalCentivizer.belongsTo(User)
  */

  // Experiential Centivizer
  Resident.hasMany(ExperientialCentivizer)
  ExperientialCentivizer.belongsTo(Resident)
  /*
      User.hasMany(ExperientialCentivizer)
      ExperientialCentivizer.belongsTo(User)
  */


  // Single player Relationships - User
  // Cognitive centivizer
  User.hasMany(CognitiveCentivizer)
  CognitiveCentivizer.belongsTo(User)
  /*
      User.hasMany(CognitiveCentivizer)
      CognitiveCentivizer.belongsTo(User)
  */

  // Physical centivizer               - renamed from pedalExerciser
  User.hasMany(PhysicalCentivizer)
  PhysicalCentivizer.belongsTo(User)
  /*
      User.hasMany(PhysicalCentivizer)
      PhysicalCentivizer.belongsTo(User)
  */

  // Experiential Centivizer
  User.hasMany(ExperientialCentivizer)
  ExperientialCentivizer.belongsTo(User)

  //personal tv, pedal exerciser, travel video?

  //not sure about these              //forget about for now
  // User.belongsToMany(
  //     LinkedAccount,
  //     {as: 'currentLinkedAccount',
  //      through: 'UserCurrrentLinkedAccount'},
  // );

  // LinkedAccount.belongsToMany(
  //     User,
  //     {as: 'principal',
  //      through: 'UserCurrrentLinkedAccount'},
  // );

  // User.belongsToMany(
  //     LinkedAccount,
  //     {as: 'linkedAccountRequest',
  //      through: 'UserCurrrentLinkedAccount'},
  // );

  // LinkedAccount.belongsToMany(
  //     User,
  //     {as: 'requestPrincipal',
  //      through: 'UserCurrrentLinkedAccount'},
  // );



  // Multiplayer 2racewithme, physicalcentivizer.residentId doesn't exist downside
  // will need to eagar load to get physicalcentivizer.residentId
  /* Racewithme.belongsToMany(Resident,{through:"RacewithmeResident"})
  Resident.belongsToMany(Racewithme,{through:"RacewithmeResident"}) */
  /*
      Racewithme.belongsToMany(User,{through:"RacewithmeUser"})
      User.belongsToMany(Racewithme,{through:"RacewithmeUser"})
  */

  /*     Researcher.belongsToMany(Affiliation,{through:"ResearcherAffiliation"})
      Affiliation.belongsToMany(Researcher,{through:"ResearcherAffiliation"}) */
  Affiliation.hasOne(Admin)
  Admin.belongsTo(Affiliation)
  // Affiliation.belongsToMany(Admin,{through:"AffiliationAdmin"})
  // Admin.belongsToMany(Affiliation,{through:"AffiliationAdmin"})
  // Cog Cen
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

  Affiliation.hasMany(Resident)
  Resident.belongsTo(Affiliation)
  Affiliation.hasMany(Staff)
  Staff.belongsTo(Affiliation)
  // Affiliation.hasMany(LinkedAccount)
  // LinkedAccount.belongsTo(Affiliation)
  Affiliation.hasMany(Group)
  Group.belongsTo(Affiliation)

  Group.belongsToMany(Resident, { through: "GroupResident" })
  Resident.belongsToMany(Group, { through: "GroupResident" })

  Group.belongsToMany(Staff, { through: "GroupStaff" })
  Staff.belongsToMany(Group, { through: "GroupStaff" })

  // LinkedAccount.belongsToMany(Resident,{through:LinkedAccountResident})
  // Resident.belongsToMany(LinkedAccount,{through:LinkedAccountResident})

  // Resident.belongsTo(LinkedAccount, {as: "PrimaryLinkedAccount"})
  // How to ensure that affiliation cannot be deleted if there are existings residents

  //an affiliation can receive many requests
  Affiliation.hasMany(AffiliationRequest)
  AffiliationRequest.belongsTo(Affiliation)

  //one resident can have max 1 request
  Resident.hasOne(AffiliationRequest)
  AffiliationRequest.belongsTo(Resident)

  //family groups
  FamilyGroup.belongsToMany(EP, { through: FamilyGroupJunctions.FamilyGroupEP });
  EP.belongsToMany(FamilyGroup, { through: FamilyGroupJunctions.FamilyGroupEP });

  FamilyGroup.belongsToMany(EPAU, { through: FamilyGroupJunctions.FamilyGroupEPAU });
  EPAU.belongsToMany(FamilyGroup, { through: FamilyGroupJunctions.FamilyGroupEPAU });

  FamilyGroup.belongsToMany(ENPAU, { through: FamilyGroupJunctions.FamilyGroupENPAU });
  ENPAU.belongsToMany(FamilyGroup, { through: FamilyGroupJunctions.FamilyGroupENPAU });

  FamilyGroup.belongsToMany(Resident, { through: FamilyGroupJunctions.FamilyGroupResident });
  Resident.belongsToMany(FamilyGroup, { through: FamilyGroupJunctions.FamilyGroupResident });

  EPAU.hasMany(FamilyGroup, { as: 'Manager', foreignKey: 'managerId' });   //for now all the managers are EPAU, can be changed later
  FamilyGroup.belongsTo(EPAU, { foreignKey: 'managerId' });

  //family group requests - polymorphic
  EPAU.hasMany(FamilyGroupRequest, {
    foreignKey: 'outsiderId',
    as: 'outsider',
    constraints: false,
    scope: {
      outsiderType: 'EPAU'
    }
  });
  FamilyGroupRequest.belongsTo(EPAU, { foreignKey: 'outsiderId', constraints: false });

  EP.hasMany(FamilyGroupRequest, {
    foreignKey: 'outsiderId',
    as: 'outsider',
    constraints: false,
    scope: {
      outsiderType: 'EP'
    }
  });
  FamilyGroupRequest.belongsTo(EP, { foreignKey: 'outsiderId', constraints: false });

  ENPAU.hasMany(FamilyGroupRequest, {
    foreignKey: 'outsiderId',
    as: 'outsider',
    constraints: false,
    scope: {
      outsiderType: 'ENPAU'
    }
  });
  FamilyGroupRequest.belongsTo(ENPAU, { foreignKey: 'outsiderId', constraints: false });

  Resident.hasMany(FamilyGroupRequest, {
    foreignKey: 'outsiderId',
    as: 'outsider',
    constraints: false,
    scope: {
      outsiderType: 'Resident'
    }
  });
  FamilyGroupRequest.belongsTo(Resident, { foreignKey: 'outsiderId', constraints: false });

  FamilyGroup.hasMany(FamilyGroupRequest);
  FamilyGroupRequest.belongsTo(FamilyGroup);



//affiliation unit
Affiliation.hasMany(AffiliationUnit);
AffiliationUnit.belongsTo(Affiliation);

//affiliation unit history
AffiliationUnit.hasMany(AffiliationUnitHistory);
AffiliationUnitHistory.belongsTo(AffiliationUnit);

//external unit
EPAU.hasMany(ExternalUnit);
ENPAU.hasMany(ExternalUnit);
EP.hasOne(ExternalUnit);
ExternalUnit.belongsTo(EP);
ExternalUnit.belongsTo(EPAU);
ExternalUnit.belongsTo(ENPAU);

//external unit history
ExternalUnit.hasMany(ExternalUnitHistory); 
ExternalUnitHistory.belongsTo(ExternalUnit); 
 



//external player
  EPAU.hasMany(EP, { foreignKey: 'EPControllerId' });
  EP.belongsTo(EPAU, {foreignKey: 'EPControllerId', as: 'EPController' });

  //resident
  EPAU.hasMany(Resident, { foreignKey: 'ResidentControllerId' });
  Resident.belongsTo(EPAU, { foreignKey: 'ResidentControllerId', as: 'ResidentController' });
  // friends list
  const friend_ENPAU_ENPAU = require("../src/models/friends/ENPAU_ENPAU_friend")
  const friend_EPAU_ENPAU = require("../src/models/friends/EPAU_ENPAU_friend")
  const friend_EPAU_EP = require("../src/models/friends/EPAU_EP_friend")
  const friend_EPAU_EPAU = require("../src/models/friends/EPAU_EPAU_friend")
  const friend_EPAU_resident = require("../src/models/friends/EPAU_resident_friend")
  const friend_EP_ENPAU = require("../src/models/friends/EP_ENPAU_friend")
  const friend_EP_EP = require("../src/models/friends/EP_EP_friend")
  const friend_resident_ENPAU = require("../src/models/friends/resident_ENPAU_friend")
  const friend_resident_EP = require("../src/models/friends/resident_EP_friend")
  const friend_resident_resident = require("../src/models/friends/resident_resident_friend")

  ENPAU.belongsToMany(ENPAU,{through:friend_ENPAU_ENPAU, as:"ENPAU2_friends", foreignKey:'ENPAU1'})
  ENPAU.belongsToMany(ENPAU,{through:friend_ENPAU_ENPAU, as:"ENPAU1_friends",foreignKey:'ENPAU2'})

  EPAU.belongsToMany(EPAU, { through: friend_EPAU_EPAU, as: "EPAU2_friends", foreignKey: 'EPAU1' })
  EPAU.belongsToMany(EPAU, { through: friend_EPAU_EPAU, as: "EPAU1_friends", foreignKey: 'EPAU2' })

  EP.belongsToMany(EP, { through: friend_EP_EP, as: "EP2_friends", foreignKey: 'EP1' })
  EP.belongsToMany(EP, { through: friend_EP_EP, as: "EP1_friends", foreignKey: 'EP2' })

  Resident.belongsToMany(Resident, { through: friend_resident_resident, as: "Resident2_friends", foreignKey: 'resident1' })
  Resident.belongsToMany(Resident, { through: friend_resident_resident, as: "Resident1_friends", foreignKey: 'resident2' })

  EPAU.belongsToMany(ENPAU, { through: friend_EPAU_ENPAU, as:"ENPAU_friends" })
  ENPAU.belongsToMany(EPAU, { through: friend_EPAU_ENPAU, as:"EPAU_friends"})

  EPAU.belongsToMany(EP, { through: friend_EPAU_EP, as:"EP_friends" })
  EP.belongsToMany(EPAU, { through: friend_EPAU_EP, as:"EPAU_friends"})

  EP.belongsToMany(ENPAU, { through: friend_EP_ENPAU, as:"ENPAU_friends" })
  ENPAU.belongsToMany(EP, { through: friend_EP_ENPAU, as:"EP_friends" })

  Resident.belongsToMany(ENPAU, { through: friend_resident_ENPAU, as:"ENPAU_friends" })
  ENPAU.belongsToMany(Resident, { through: friend_resident_ENPAU, as:"Resident_friends" })

  Resident.belongsToMany(EP, { through: friend_resident_EP, as:"EP_friends" })
  EP.belongsToMany(Resident, { through: friend_resident_EP, as:"Resident_friends" })

  EPAU.belongsToMany(Resident, { through: friend_EPAU_resident, as:"Resident_friends" })
  Resident.belongsToMany(EPAU, { through: friend_EPAU_resident, as:"EPAU_friends" })


  //friend request 
  const friend_request_ENPAU_ENPAU = require("../src/models/friend_requests/ENPAU_ENPAU_friend_request")
  const friend_request_EPAU_ENPAU = require("../src/models/friend_requests/EPAU_ENPAU_friend_request")
  const friend_request_EPAU_EP = require("../src/models/friend_requests/EPAU_EP_friend_request")
  const friend_request_EPAU_EPAU = require("../src/models/friend_requests/EPAU_EPAU_friend_request")
  const friend_request_EPAU_resident = require("../src/models/friend_requests/EPAU_resident_friend_request")
  const friend_request_EP_ENPAU = require("../src/models/friend_requests/EP_ENPAU_friend_request")
  const friend_request_EP_EP = require("../src/models/friend_requests/EP_EP_friend_request")
  const friend_request_resident_ENPAU = require("../src/models/friend_requests/resident_ENPAU_friend_request")
  const friend_request_resident_EP = require("../src/models/friend_requests/resident_EP_friend_request")
  const friend_request_resident_resident = require("../src/models/friend_requests/resident_resident_friend_request")
  // 
  ENPAU.hasMany(friend_request_ENPAU_ENPAU, { foreignKey: "ENPAU1" })
  ENPAU.hasMany(friend_request_ENPAU_ENPAU, { foreignKey: "ENPAU2" })
  friend_request_ENPAU_ENPAU.belongsTo(ENPAU, { as: "ENPAU1_FR", foreignKey: "ENPAU1" })
  friend_request_ENPAU_ENPAU.belongsTo(ENPAU, { as: "ENPAU2_FR", foreignKey: "ENPAU2" })
  //

  Resident.hasMany(friend_request_resident_resident, { foreignKey: "resident1" })
  Resident.hasMany(friend_request_resident_resident, { foreignKey: "resident2" })
  friend_request_resident_resident.belongsTo(Resident, { as: "Resident1_FR", foreignKey: "resident1" })
  friend_request_resident_resident.belongsTo(Resident, { as: "Resident2_FR", foreignKey: "resident2" })
  //
  EP.hasMany(friend_request_EP_EP, { foreignKey: "EP1" })
  EP.hasMany(friend_request_EP_EP, { foreignKey: "EP2" })
  friend_request_EP_EP.belongsTo(EP, { as: 'EP1_FR', foreignKey: "EP1" })
  friend_request_EP_EP.belongsTo(EP, { as: 'EP2_FR', foreignKey: "EP2" })
  //
  EPAU.hasMany(friend_request_EPAU_EPAU, { foreignKey: "EPAU1" })
  EPAU.hasMany(friend_request_EPAU_EPAU, { foreignKey: "EPAU2" })
  friend_request_EPAU_EPAU.belongsTo(EPAU, { as: 'EPAU1_FR', foreignKey: "EPAU1" })
  friend_request_EPAU_EPAU.belongsTo(EPAU, { as: 'EPAU2_FR', foreignKey: "EPAU2" })
  //
  EPAU.hasMany(friend_request_EPAU_ENPAU)
  friend_request_EPAU_ENPAU.belongsTo(EPAU)

  ENPAU.hasMany(friend_request_EPAU_ENPAU)
  friend_request_EPAU_ENPAU.belongsTo(ENPAU)
  //
  EPAU.hasMany(friend_request_EPAU_EP)
  friend_request_EPAU_EP.belongsTo(EPAU)

  EP.hasMany(friend_request_EPAU_EP)
  friend_request_EPAU_EP.belongsTo(EP)
  //
  EPAU.hasMany(friend_request_EPAU_resident)
  friend_request_EPAU_resident.belongsTo(EPAU)

  Resident.hasMany(friend_request_EPAU_resident)
  friend_request_EPAU_resident.belongsTo(Resident)
  //
  EP.hasMany(friend_request_EP_ENPAU)
  friend_request_EP_ENPAU.belongsTo(EP)

  ENPAU.hasMany(friend_request_EP_ENPAU)
  friend_request_EP_ENPAU.belongsTo(ENPAU)

  //
  Resident.hasMany(friend_request_resident_ENPAU)
  friend_request_resident_ENPAU.belongsTo(Resident)

  ENPAU.hasMany(friend_request_resident_ENPAU)
  friend_request_resident_ENPAU.belongsTo(ENPAU)
  //
  Resident.hasMany(friend_request_resident_EP)
  friend_request_resident_EP.belongsTo(Resident)

  EP.hasMany(friend_request_resident_EP)
  friend_request_resident_EP.belongsTo(EP)


  //notifications: polymorphic 
  function notificationUser(UserModel, type){
    UserModel.hasMany(Notification, {
      foreignKey: 'userId',
      as: 'user',
      constraints: false,
      scope: {
        userType: type
      }
    });
    Notification.belongsTo(UserModel, { foreignKey: 'userId', constraints: false });
  }
  notificationUser(EPAU, 'EPAU');
  notificationUser(ENPAU, 'ENPAU');
  notificationUser(Admin, 'Admin');
  notificationUser(Staff, 'Staff');
  notificationUser(System, 'System');

  function notificationRequest(RequestModel, type){ //a request can be linked to multiple notifications, but one notif links to one req
    RequestModel.hasMany(Notification, {
      foreignKey: 'requestId',
      as: 'request',
      constraints: false,
      scope: {
        requestType: type
      }
    });
    Notification.belongsTo(RequestModel, { foreignKey: 'requestId', constraints: false });
  }
  notificationRequest(FamilyGroupRequest, 'familyGroup');

  notificationRequest(friend_request_ENPAU_ENPAU, 'friend');
  notificationRequest(friend_request_EPAU_ENPAU, 'friend');
  notificationRequest(friend_request_EPAU_EP, 'friend');
  notificationRequest(friend_request_EPAU_EPAU, 'friend');
  notificationRequest(friend_request_EPAU_resident, 'friend');
  notificationRequest(friend_request_EP_ENPAU, 'friend');
  notificationRequest(friend_request_EP_EP, 'friend');
  notificationRequest(friend_request_resident_ENPAU, 'friend');
  notificationRequest(friend_request_resident_EP, 'friend');
  notificationRequest(friend_request_resident_resident, 'friend');

  notificationRequest(AffiliationRequest, 'affiliation');

}
