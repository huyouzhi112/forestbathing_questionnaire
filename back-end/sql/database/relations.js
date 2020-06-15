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

  // const Triggers = require('../src/models/session_models/Cognitive_Centivizer/cognitive_centivizer_trigger')
  // const PhysicalCentivizer = require('../src/models/session_models/Physical_Centivizer/physical_centivizer')
  // const PhysicalCentivizerVideo = require('../src/models/session_models/Physical_Centivizer/physical_centivizer_video_info')
  // const PhysicalCentivizerEvent = require('../src/models/session_models/Physical_Centivizer/physical_centivizer_event')
  // const VirtualReality = require("../src/models/session_models/Virtual_Reality_Centivizer/VirtualReality")
  // const VirtualRealityTimestamp = require("../src/models/session_models/Virtual_Reality_Centivizer/VirtualRealityTimestamp")
  // const ExperientialCentivizer = require("../src/models/session_models/Experiential_Centivizer/experiential_centivizer")
  // const ExperientialCentivizerNPC = require("../src/models/session_models/Experiential_Centivizer/experiential_centivizer_npc")
  // const ExperientialCentivizerTimestamp = require("../src/models/session_models/Experiential_Centivizer/experiential_centivizer_timestamp")
  // const ExperientialCentivizerSpeedReport = require("../src/models/session_models/Experiential_Centivizer/experiential_centivizer_speed_report")

  // const LinkedAccountResident = require('../src/models/LinkedAccountResident')
  // const cognitiveStudy = require("../src/models/cognitive_centivizer_research/cognitiveStudy")
  // const cognitiveResearcherRole = require("../src/models/cognitive_centivizer_research/cognitiveResearcherRole")
  // const cognitiveParticipant = require("../src/models/cognitive_centivizer_research/participant")
  // const cognitiveResearcher = require("../src/models/cognitive_centivizer_research/researcher")
  // const tagmeQuick = require("../src/models/cognitive_centivizer_research/tagme-quick")
  // const tagmeWhere = require("../src/models/cognitive_centivizer_research/tagme-where")
  // const tagmeBigger = require("../src/models/cognitive_centivizer_research/tagme-bigger")
  // cognitiveStudy.belongsToMany(cognitiveResearcher, { through: cognitiveResearcherRole })
  // cognitiveResearcher.belongsToMany(cognitiveStudy, { through: cognitiveResearcherRole })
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
  // Resident.hasMany(CognitiveCentivizer)
  // CognitiveCentivizer.belongsTo(Resident)
  // /*
  //     User.hasMany(CognitiveCentivizer)
  //     CognitiveCentivizer.belongsTo(User)
  // */

  // // Physical centivizer
  // Resident.hasMany(PhysicalCentivizer)
  // PhysicalCentivizer.belongsTo(Resident)
  // /*
  //     User.hasMany(PhysicalCentivizer)
  //     PhysicalCentivizer.belongsTo(User)
  // */

  // // Experiential Centivizer
  // Resident.hasMany(ExperientialCentivizer)
  // ExperientialCentivizer.belongsTo(Resident)
  // /*
  //     User.hasMany(ExperientialCentivizer)
  //     ExperientialCentivizer.belongsTo(User)
  // */


  // // Single player Relationships - User
  // // Cognitive centivizer
  // User.hasMany(CognitiveCentivizer)
  // CognitiveCentivizer.belongsTo(User)
  // /*
  //     User.hasMany(CognitiveCentivizer)
  //     CognitiveCentivizer.belongsTo(User)
  // */

  // // Physical centivizer               - renamed from pedalExerciser
  // User.hasMany(PhysicalCentivizer)
  // PhysicalCentivizer.belongsTo(User)
  // /*
  //     User.hasMany(PhysicalCentivizer)
  //     PhysicalCentivizer.belongsTo(User)
  // */

  // // Experiential Centivizer
  // User.hasMany(ExperientialCentivizer)
  // ExperientialCentivizer.belongsTo(User)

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
  // CognitiveCentivizer.hasMany(Triggers)
  // Triggers.belongsTo(CognitiveCentivizer)
  // CognitiveCentivizer.hasMany(Interaction)
  // Interaction.belongsTo(CognitiveCentivizer)
  // Phy Cen
  // PhysicalCentivizer.hasMany(PhysicalCentivizerVideo)
  // PhysicalCentivizerVideo.belongsTo(PhysicalCentivizer)
  // PhysicalCentivizer.hasMany(PhysicalCentivizerEvent)
  // PhysicalCentivizerEvent.belongsTo(PhysicalCentivizer)
  // Exp Cen
  // ExperientialCentivizer.hasMany(ExperientialCentivizerNPC)
  // ExperientialCentivizerNPC.belongsTo(ExperientialCentivizer)
  // ExperientialCentivizer.hasMany(ExperientialCentivizerTimestamp)
  // ExperientialCentivizerTimestamp.belongsTo(ExperientialCentivizer)
  // ExperientialCentivizer.hasMany(ExperientialCentivizerSpeedReport)
  // ExperientialCentivizerSpeedReport.belongsTo(ExperientialCentivizer)
  // Virtual Reality
  // VirtualReality.hasMany(VirtualRealityTimestamp)
  // VirtualRealityTimestamp.belongsTo(VirtualReality)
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
  const ENPAU_ENPAU_friend = require("../src/models/friends/ENPAU_ENPAU_friend")
  const ENPAU_EPAU_friend = require("../src/models/friends/ENPAU_EPAU_friend")
  const ENPAU_EP_friend = require("../src/models/friends/ENPAU_EP_friend")
  const ENPAU_resident_friend = require("../src/models/friends/ENPAU_resident_friend")
  
  const EPAU_ENPAU_friend = require("../src/models/friends/EPAU_ENPAU_friend")
  const EPAU_EP_friend = require("../src/models/friends/EPAU_EP_friend")
  const EPAU_EPAU_friend = require("../src/models/friends/EPAU_EPAU_friend")
  const EPAU_resident_friend = require("../src/models/friends/EPAU_resident_friend")

  const EP_ENPAU_friend = require("../src/models/friends/EP_ENPAU_friend")
  const EP_EPAU_friend = require("../src/models/friends/EP_EPAU_friend")
  const EP_resident_friend = require("../src/models/friends/EP_resident_friend")
  const EP_EP_friend = require("../src/models/friends/EP_EP_friend")

  const resident_ENPAU_friend = require("../src/models/friends/resident_ENPAU_friend")
  const resident_EP_friend = require("../src/models/friends/resident_EP_friend")
  const resident_resident_friend = require("../src/models/friends/resident_resident_friend")
  const resident_EPAU_friend = require("../src/models/friends/resident_EPAU_friend")
  function setUpFriendRelations(userModel, friendModel, relationModel){
    userModel.hasMany(relationModel, { foreignKey: "userId" })
    friendModel.hasMany(relationModel, { foreignKey: "friendId" })
    relationModel.belongsTo(userModel, { as: "user", foreignKey: "userId" })
    relationModel.belongsTo(friendModel, { as: "friend", foreignKey: "friendId" })
  }
  setUpFriendRelations(EPAU,EPAU,EPAU_EPAU_friend)
  setUpFriendRelations(EPAU,ENPAU,EPAU_ENPAU_friend)
  setUpFriendRelations(EPAU,EP,EPAU_EP_friend)
  setUpFriendRelations(EPAU,Resident,EPAU_resident_friend)

  setUpFriendRelations(ENPAU,EPAU,ENPAU_EPAU_friend)
  setUpFriendRelations(ENPAU,ENPAU,ENPAU_ENPAU_friend)
  setUpFriendRelations(ENPAU,EP,ENPAU_EP_friend)
  setUpFriendRelations(ENPAU,Resident,ENPAU_resident_friend)
  
  setUpFriendRelations(EP,EPAU,EP_EPAU_friend)
  setUpFriendRelations(EP,ENPAU,EP_ENPAU_friend)
  setUpFriendRelations(EP,EP,EP_EP_friend)
  setUpFriendRelations(EP,Resident,EP_resident_friend)
  
  setUpFriendRelations(Resident,EPAU,resident_EPAU_friend)
  setUpFriendRelations(Resident,ENPAU,resident_ENPAU_friend)
  setUpFriendRelations(Resident,EP,resident_EP_friend)
  setUpFriendRelations(Resident,Resident,resident_resident_friend)
  
/*
  ENPAU.belongsToMany(ENPAU,{through:ENPAU_ENPAU_friend, as:"ENPAU2_friends", foreignKey:'ENPAU1'})
  ENPAU.belongsToMany(ENPAU,{through:ENPAU_ENPAU_friend, as:"ENPAU1_friends",foreignKey:'ENPAU2'})

  EPAU.belongsToMany(EPAU, { through: EPAU_EPAU_friend, as: "EPAU2_friends", foreignKey: 'EPAU1' })
  EPAU.belongsToMany(EPAU, { through: EPAU_EPAU_friend, as: "EPAU1_friends", foreignKey: 'EPAU2' })

  EP.belongsToMany(EP, { through: EP_EP_friend, as: "EP2_friends", foreignKey: 'EP1' })
  EP.belongsToMany(EP, { through: EP_EP_friend, as: "EP1_friends", foreignKey: 'EP2' })

  Resident.belongsToMany(Resident, { through: resident_resident_friend, as: "Resident2_friends", foreignKey: 'resident1' })
  Resident.belongsToMany(Resident, { through: resident_resident_friend, as: "Resident1_friends", foreignKey: 'resident2' })

  EPAU.belongsToMany(ENPAU, { through: EPAU_ENPAU_friend, as:"ENPAU_friends" })
  ENPAU.belongsToMany(EPAU, { through: EPAU_ENPAU_friend, as:"EPAU_friends"})

  EPAU.belongsToMany(EP, { through: EPAU_EP_friend, as:"EP_friends" })
  EP.belongsToMany(EPAU, { through: EPAU_EP_friend, as:"EPAU_friends"})

  EP.belongsToMany(ENPAU, { through: EP_ENPAU_friend, as:"ENPAU_friends" })
  ENPAU.belongsToMany(EP, { through: EP_ENPAU_friend, as:"EP_friends" })

  Resident.belongsToMany(ENPAU, { through: resident_ENPAU_friend, as:"ENPAU_friends" })
  ENPAU.belongsToMany(Resident, { through: resident_ENPAU_friend, as:"Resident_friends" })

  Resident.belongsToMany(EP, { through: resident_EP_friend, as:"EP_friends" })
  EP.belongsToMany(Resident, { through: resident_EP_friend, as:"Resident_friends" })

  EPAU.belongsToMany(Resident, { through: EPAU_resident_friend, as:"Resident_friends" })
  Resident.belongsToMany(EPAU, { through: EPAU_resident_friend, as:"EPAU_friends" })
 */

  //friend request 
  const ENPAU_ENPAU_friend_request = require("../src/models/friend_requests/ENPAU_ENPAU_friend_request")
  const ENPAU_EPAU_friend_request = require("../src/models/friend_requests/ENPAU_EPAU_friend_request")
  const ENPAU_EP_friend_request = require("../src/models/friend_requests/ENPAU_EP_friend_request")
  const ENPAU_resident_friend_request = require("../src/models/friend_requests/ENPAU_resident_friend_request")
  
  const EPAU_ENPAU_friend_request = require("../src/models/friend_requests/EPAU_ENPAU_friend_request")
  const EPAU_EP_friend_request = require("../src/models/friend_requests/EPAU_EP_friend_request")
  const EPAU_EPAU_friend_request = require("../src/models/friend_requests/EPAU_EPAU_friend_request")
  const EPAU_resident_friend_request = require("../src/models/friend_requests/EPAU_resident_friend_request")

  const EP_ENPAU_friend_request = require("../src/models/friend_requests/EP_ENPAU_friend_request")
  const EP_EP_friend_request = require("../src/models/friend_requests/EP_EP_friend_request")
  const EP_EPAU_friend_request = require("../src/models/friend_requests/EP_EPAU_friend_request")
  const EP_resident_friend_request = require("../src/models/friend_requests/EP_resident_friend_request")
  
  const resident_ENPAU_friend_request = require("../src/models/friend_requests/resident_ENPAU_friend_request")
  const resident_EP_friend_request = require("../src/models/friend_requests/resident_EP_friend_request")
  const resident_EPAU_friend_request = require("../src/models/friend_requests/resident_EPAU_friend_request")
  const resident_resident_friend_request = require("../src/models/friend_requests/resident_resident_friend_request")
  
  function setUpRequestRelations(requestorModel, receiverModel, relationModel){
    requestorModel.hasMany(relationModel, { foreignKey: "requestorId" })
    receiverModel.hasMany(relationModel, { foreignKey: "receiverId" })
    relationModel.belongsTo(requestorModel, { as: "requestor", foreignKey: "requestorId" })
    relationModel.belongsTo(receiverModel, { as: "receiver", foreignKey: "receiverId" })
  }
  setUpRequestRelations(EPAU,EPAU,EPAU_EPAU_friend_request)
  setUpRequestRelations(EPAU,ENPAU,EPAU_ENPAU_friend_request)
  setUpRequestRelations(EPAU,EP,EPAU_EP_friend_request)
  setUpRequestRelations(EPAU,Resident,EPAU_resident_friend_request)

  setUpRequestRelations(ENPAU,EPAU,ENPAU_EPAU_friend_request)
  setUpRequestRelations(ENPAU,ENPAU,ENPAU_ENPAU_friend_request)
  setUpRequestRelations(ENPAU,EP,ENPAU_EP_friend_request)
  setUpRequestRelations(ENPAU,Resident,ENPAU_resident_friend_request)
  
  setUpRequestRelations(EP,EPAU,EP_EPAU_friend_request)
  setUpRequestRelations(EP,ENPAU,EP_ENPAU_friend_request)
  setUpRequestRelations(EP,EP,EP_EP_friend_request)
  setUpRequestRelations(EP,Resident,EP_resident_friend_request)
  
  setUpRequestRelations(Resident,EPAU,resident_EPAU_friend_request)
  setUpRequestRelations(Resident,ENPAU,resident_ENPAU_friend_request)
  setUpRequestRelations(Resident,EP,resident_EP_friend_request)
  setUpRequestRelations(Resident,Resident,resident_resident_friend_request)
  /* // 
  ENPAU.hasMany(ENPAU_ENPAU_friend_request, { foreignKey: "ENPAU1" })
  ENPAU.hasMany(ENPAU_ENPAU_friend_request, { foreignKey: "ENPAU2" })
  ENPAU_ENPAU_friend_request.belongsTo(ENPAU, { as: "ENPAU1_FR", foreignKey: "ENPAU1" })
  ENPAU_ENPAU_friend_request.belongsTo(ENPAU, { as: "ENPAU2_FR", foreignKey: "ENPAU2" })
  //

  Resident.hasMany(resident_resident_friend_request, { foreignKey: "resident1" })
  Resident.hasMany(resident_resident_friend_request, { foreignKey: "resident2" })
  resident_resident_friend_request.belongsTo(Resident, { as: "Resident1_FR", foreignKey: "resident1" })
  resident_resident_friend_request.belongsTo(Resident, { as: "Resident2_FR", foreignKey: "resident2" })
  //
  EP.hasMany(friend_request_EP_EP, { foreignKey: "EP1" })
  EP.hasMany(friend_request_EP_EP, { foreignKey: "EP2" })
  friend_request_EP_EP.belongsTo(EP, { as: 'EP1_FR', foreignKey: "EP1" })
  friend_request_EP_EP.belongsTo(EP, { as: 'EP2_FR', foreignKey: "EP2" })
  //
  EPAU.hasMany(EPAU_EPAU_friend_request, { foreignKey: "EPAU1" })
  EPAU.hasMany(EPAU_EPAU_friend_request, { foreignKey: "EPAU2" })
  EPAU_EPAU_friend_request.belongsTo(EPAU, { as: 'EPAU1_FR', foreignKey: "EPAU1" })
  EPAU_EPAU_friend_request.belongsTo(EPAU, { as: 'EPAU2_FR', foreignKey: "EPAU2" })
  //
  EPAU.hasMany(EPAU_ENPAU_friend_request)
  EPAU_ENPAU_friend_request.belongsTo(EPAU)

  ENPAU.hasMany(EPAU_ENPAU_friend_request)
  EPAU_ENPAU_friend_request.belongsTo(ENPAU)
  //
  EPAU.hasMany(EPAU_EP_friend_request)
  EPAU_EP_friend_request.belongsTo(EPAU)

  EP.hasMany(EPAU_EP_friend_request)
  EPAU_EP_friend_request.belongsTo(EP)
  //
  EPAU.hasMany(EPAU_resident_friend_request)
  EPAU_resident_friend_request.belongsTo(EPAU)

  Resident.hasMany(EPAU_resident_friend_request)
  EPAU_resident_friend_request.belongsTo(Resident)
  //
  EP.hasMany(friend_request_EP_ENPAU)
  friend_request_EP_ENPAU.belongsTo(EP)

  ENPAU.hasMany(friend_request_EP_ENPAU)
  friend_request_EP_ENPAU.belongsTo(ENPAU)

  //
  Resident.hasMany(resident_ENPAU_friend_request)
  resident_ENPAU_friend_request.belongsTo(Resident)

  ENPAU.hasMany(resident_ENPAU_friend_request)
  resident_ENPAU_friend_request.belongsTo(ENPAU)
  //
  Resident.hasMany(resident_EP_friend_request)
  resident_EP_friend_request.belongsTo(Resident)

  EP.hasMany(resident_EP_friend_request)
  resident_EP_friend_request.belongsTo(EP)
 */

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

  // notificationRequest(ENPAU_ENPAU_friend_request, 'friend');
  // notificationRequest(EPAU_ENPAU_friend_request, 'friend');
  // notificationRequest(EPAU_EP_friend_request, 'friend');
  // notificationRequest(EPAU_EPAU_friend_request, 'friend');
  // notificationRequest(EPAU_resident_friend_request, 'friend');
  // notificationRequest(friend_request_EP_ENPAU, 'friend');
  // notificationRequest(friend_request_EP_EP, 'friend');
  // notificationRequest(resident_ENPAU_friend_request, 'friend');
  // notificationRequest(resident_EP_friend_request, 'friend');
  // notificationRequest(resident_resident_friend_request, 'friend');

  notificationRequest(AffiliationRequest, 'affiliation');

}
