"use strict";

const express = require('express');
const router = express.Router();

const checkAuth = require('../middleware/check-auth');
const RequestValidation = require('../request-schemas/family_groups/family_groups');
const { Joi, celebrate } = require('celebrate');
const AdminSQL = require('../sql/src/models/long_term_care_models/admin');
const AffiliationSQL = require('../sql/src/models/long_term_care_models/affiliation');
const ResidentSQL = require('../sql/src/models/long_term_care_models/resident');
const GroupSQL = require('../sql/src/models/long_term_care_models/group');
const LinkedAccountSQL = require('../sql/src/models/long_term_care_models/linked_accounts');
const StaffSQL = require('../sql/src/models/long_term_care_models/staff');

const EPSQL = require('../sql/src/models/external_player');
const EPAUSQL = require('../sql/src/models/external_paying_autonomous_user');
const ENPAUSQL = require('../sql/src/models/external_non_paying_autonomous_user');
const FamilyGroupSQL = require('../sql/src/models/family_group');
const FamilyGroupRequestSQL = require('../sql/src/models/family_group_request');
const FamilyGroupJunctionSQLs = require('../sql/src/models/family_group_junctions');

const errors_list = require('../controllers/errors');
const { Op } = require('sequelize');
const global = require('../controllers/globals');

//checks if there are any duplicate values within array
function hasDuplicates(array) {
    let valuesSoFar = Object.create(null);
    for (let i = 0; i < array.length; ++i) {
        let value = array[i];
        if (value in valuesSoFar) {
            return true;
        }
        valuesSoFar[value] = true;
    }
    return false;
}

//searches given SQLdb for ids in given array, counts results to show if anything was not found
async function checkNotExists(ids, SQL){
    let result = await SQL.findAndCountAll({
        where: {
            id: ids,
        }
    }); 
    if(result.count !== ids.length){return true;} 
    return false;
}

//check if ANY of the ids in an array has an active invite to join the family group from the manager
async function checkAlreadyInvitedByManager(family_group_name, ids, type){
    let result = await FamilyGroupRequestSQL.findAll({
        where: {
            [Op.and]: [
                {familyGroupName: family_group_name},
                {outsiderType: type},
                {outsiderId: ids},
                {fromManager: true},
                {fromOutsider: false},
                {status: 'pending'},
            ]
        }
    });
    return result.length > 0;
}

//check if any of the listed entities (of a particular type) have already requested to join this family group
async function checkAlreadyRequestedToJoin(family_group_name, requesterIDs, type){
    let result = await FamilyGroupRequestSQL.findAndCountAll({
        where: {
            [Op.and]: [
                {familyGroupName: family_group_name},
                {outsiderType: type},
                {outsiderId: requesterIDs},
                {fromManager: false},
                {fromOutsider: true},
                {status: 'pending'},
            ]
        }
    }); console.log(result.count);
    return result.count > 0;
}

//check that no id in the first array is contained by an item in the second array
function noneContained(ids, container){
    let found = false;
    ids.forEach( (id) => {
        container.forEach( (item) => {
            if(id === item.id){
                found = true;
            }
        })
    });
    return !found;
}

//check if the person is already in the given family group
//FAMILY GROUP MUST HAVE EP, RESIDENT, EPAU, ENPAU ALL EAGER LOADED
async function errorAlreadyInGroup(outsiderType, outsiderId, family_group, res){
    //check the outsider exists and add them to family group
    if(outsiderType === global.EP){
        if(!noneContained( [outsiderId], family_group.EPs)){
            return errors_list.already_joined(res, global.EP);
        }

    } else if(outsiderType === global.resident){
        if(!noneContained( [outsiderId], family_group.residents)){
            return errors_list.already_joined(res, global.resident);
        }

    } else if(outsiderType === global.EPAU){
        if(!noneContained( [outsiderId], family_group.EPAUs)){
            return errors_list.already_joined(res, global.EPAU);
        }

    } else if(outsiderType === global.ENPAU){
        if(!noneContained( [outsiderId], family_group.ENPAUs)){
            return errors_list.already_joined(res, global.ENPAU);
        }

    } else {
        return errors_list.unknown_outsider_type(res);
    }
}

//check if the entity exists
async function errorExistenceFamilyGroupRoles(outsiderType, outsiderId, res){
    if(outsiderType === global.EP){
        //fetch the EP
        const ep = await EPSQL.findByPk(outsiderId);
        if(!ep) { return errors_list.EP_not_found(res, outsiderId); }

    } else if(outsiderType === global.resident){
        //fetch the resident
        const resident = await ResidentSQL.findByPk(outsiderId);
        if(!resident) { return errors_list.resident_not_found(res, outsiderId); }

    } else if(outsiderType === global.EPAU){
        //fetch the EPAU
        const epau = await EPAUSQL.findByPk(outsiderId);
        if(!epau) { return errors_list.EPAU_not_found(res, outsiderId); }

    } else if(outsiderType === global.ENPAU){
        //fetch the ENPAU
        const enpau = await ENPAUSQL.findByPk(outsiderId);
        if(!enpau) { return errors_list.ENPAU_not_found(res, outsiderId); }

    } else {
        return errors_list.unknown_outsider_type(res);
    }
}

//checks if the entity instance exists in database and user has control over entity requests
async function errorExistenceOrHandlingPermission(outsiderType, outsiderId, userID, res){
    if(outsiderType === global.EP){
        //fetch the EP
        const ep = await EPSQL.findByPk(outsiderId);
        if(!ep) { return errors_list.EP_not_found(res, outsiderId); }

        //check the accepter is their controller
        if(ep.EPControllerId !== userID){  console.log('You are not controller');
            return errors_list.unauthorized(res);
        }

        //return no error

    } else if(outsiderType === global.resident){
        //fetch the resident
        const resident = await ResidentSQL.findByPk(outsiderId);
        if(!resident) { return errors_list.resident_not_found(res, outsiderId); }

        //check the accepter is their controller
        if(resident.ResidentControllerId !== userID){  console.log('You are not controller');
            return errors_list.unauthorized(res);
        }

    } else if(outsiderType === global.EPAU){
        //fetch the EPAU
        const epau = await EPAUSQL.findByPk(outsiderId);
        if(!epau) { return errors_list.EPAU_not_found(res, outsiderId); }

        //check the accepter is the person themself
        if(outsiderId !== userID){  console.log('You are not the person');
            return errors_list.unauthorized(res);
        }

    } else if(outsiderType === global.ENPAU){
        //fetch the ENPAU
        const enpau = await ENPAUSQL.findByPk(outsiderId);
        if(!enpau) { return errors_list.ENPAU_not_found(res, outsiderId); }

        //check the accepter is the person themself
        if(outsiderId !== userID){  console.log('You are not the person');
            return errors_list.unauthorized(res);
        }

    } else {
        return errors_list.unknown_outsider_type(res);
    }
}

router.route('/')   // Get all family groups
    
    .get(checkAuth, async function (req, res) {
        if (req.userData.user_type === global.system) {
            try {
                const family_groups = await FamilyGroupSQL.findAll();
                if (!family_groups) {return errors_list.family_groups_not_found(res);}

                return res.status(200).json({
                    success: true,
                    familyGroups: family_groups,
                });

            } catch (error) {
               return errors_list.general(res, error);
            }

        } else {
            return errors_list.unauthorized(res);
        }
    }); 
    
router.post('/create', checkAuth, 

    celebrate({ body: RequestValidation.family_groups_POST_schema, }),

    async function(req, res){
        console.log(req.body);

        try{
            //check that none of the id arrays contain duplicates
            if(hasDuplicates(req.body.EP_ids) || hasDuplicates(req.body.resident_ids) || hasDuplicates(req.body.EPAU_ids)|| hasDuplicates(req.body.ENPAU_ids)){
                return errors_list.duplicate_ids(res);
            }

            let family_group_manager_id;
            if(req.userData.user_type === global.system){   //Centivizer admins have permission
                if(!req.body.manager_id){                //check that a manager (EPAU) ID was provided
                    return errors_list.need_manager_id(res);
                }
                family_group_manager_id = req.body.manager_id;

            } else if (req.userData.user_type === global.EPAU) { //EPAU creates family grounp under their account
                family_group_manager_id = req.userData.userID;
            
            } else {
                return errors_list.unauthorized(res);
            }

            // Check the manager exists
            const family_group_manager = await EPAUSQL.findByPk(family_group_manager_id);
            if(!family_group_manager){
                return errors_list.EPAU_not_found(res, family_group_manager_id);
            }

            //check if there are duplicate ids listed
            if(hasDuplicates(req.body.EP_ids) || hasDuplicates(req.body.resident_ids) || hasDuplicates(req.body.EPAU_ids)|| hasDuplicates(req.body.ENPAU_ids)){
                return errors_list.duplicate_ids(res);
            }

            //check that all the invited members exist
            let ep_not_exists = await checkNotExists(req.body.EP_ids, EPSQL);
            if(ep_not_exists){ return errors_list.one_or_more_EPs_not_found(res); }

            let resident_not_exists = await checkNotExists(req.body.resident_ids, ResidentSQL);
            if(resident_not_exists){ return errors_list.one_or_more_residents_not_found(res); }

            let epau_not_exists = await checkNotExists(req.body.EPAU_ids, EPAUSQL);
            if(epau_not_exists){ return errors_list.one_or_more_EPAUs_not_found(res); }

            let enpau_not_exists = await checkNotExists(req.body.ENPAU_ids, ENPAUSQL);
            if(enpau_not_exists){ return errors_list.one_or_more_ENPAUs_not_found(res); }

            //everyone exists, create group and send them requests
            const new_family_group = await FamilyGroupSQL.create({
                name: req.body.name,
                description: req.body.description || '',
                managerId: family_group_manager_id,
            });

            //first add the manager into the group
            await FamilyGroupJunctionSQLs.FamilyGroupEPAU.create({
                familyGroupName: req.body.name,
                EPAUId: family_group_manager_id,
            });

            let new_requests = [];

            req.body.EP_ids.forEach( (id) => {  //EPs
                new_requests.push({
                    outsiderType: global.EP,
                    outsiderId: id,
                    fromManager: true,
                    fromOutsider: false,
                    status: 'pending',
                    familyGroupName: req.body.name,
                });
            });

            req.body.resident_ids.forEach( (id) => {  //residents
                new_requests.push({
                    outsiderType: global.resident,
                    outsiderId: id,
                    fromManager: true,
                    fromOutsider: false,
                    status: 'pending',
                    familyGroupName: req.body.name,
                });
            });

            req.body.EPAU_ids.forEach( (id) => {  //EPAU
                if(id !== family_group_manager_id){     //cannot add the manager twice
                    new_requests.push({
                        outsiderType: global.EPAU,
                        outsiderId: id,
                        fromManager: true,
                        fromOutsider: false,
                        status: 'pending',
                        familyGroupName: req.body.name,
                    });
                }
            });

            req.body.ENPAU_ids.forEach( (id) => {  //ENPAU
                new_requests.push({
                    outsiderType: global.ENPAU,
                    outsiderId: id,
                    fromManager: true,
                    fromOutsider: false,
                    status: 'pending',
                    familyGroupName: req.body.name,
                });
            });

            //store the requests
            await FamilyGroupRequestSQL.bulkCreate(new_requests);

            return res.status(201).json({
                success: true,
                message: "Family Group Created Successfully, everyone listed was invited",
                name: new_family_group.name,
            })

        } catch (error) {
            return errors_list.general(res, error);
        }

        
    }
);
    
router.route('/:family_group_name')

    //Get family group
    .get(checkAuth,

        celebrate({
            params: Joi.object().keys({
                family_group_name: Joi.string().required().min(3).max(30),
            }),
        }),
        
        async function (req, res) {
            console.log(req.userData);

            try{
                const family_group = await FamilyGroupSQL.findByPk(req.params.family_group_name,
                    {
                        attributes: { exclude: ['createdAt', 'updatedAt'] },
                    });
    
                if (!family_group) { return errors_list.family_group_with_name_not_found(res, req.params.family_group_name);}
    
                if (req.userData.user_type === global.system) {
                    //centivizer admin have permission
                } else if (req.userData.user_type === global.EPAU) {
                    const epaus = await family_group.getEPAUs();

                    //check that the EPAU is in this group
                    let verified = false;
                    epaus.forEach((r) => {
                        if (r.id == req.userData.userID) {
                            verified = true;
                        }
                    });
                    if (!verified) {return errors_list.not_in_family_group(res);}
                    
                } else if (req.userData.user_type === global.ENPAU) {
                    const enpaus = await family_group.getENPAUs();

                    //check that the ENPAU is in this group
                    let verified = false;
                    enpaus.forEach((r) => {
                        if (r.id == req.userData.userID) {
                            verified = true;
                        }
                    });
                    if (!verified) {return errors_list.not_in_family_group(res);}
                    
                } else {
                    return errors_list.unauthorized(res);
                }

                return res.status(200).json({
                    success: true,
                    familyGroup: family_group,
                });
            
            } catch (error) {
                return errors_list.general(res, error);
            }
        }    
    )

    //update family group description, name cannot be edited
    .put(checkAuth,
        
        celebrate({
            params: Joi.object().keys({
                family_group_name: Joi.string().min(3).max(30).required(),
            }),
            body: RequestValidation.family_groups_PUT_name_schema,
        }), 
    
        async function (req, res) {
            try{
                const family_group = await FamilyGroupSQL.findByPk(req.params.family_group_name);
                if (!family_group) {return errors_list.family_group_with_name_not_found(res, req.params.family_group_name);}

                if (req.userData.user_type === global.system) {     //Centivizer admin have permission to edit
                    
                } else if (req.userData.user_type === global.EPAU) { //check that they are the manager
                    if(family_group.managerId !== req.userData.userID){ console.log('you are not manager!');
                        return errors_list.unauthorized(res);
                    } 
                        
                } else {    //unauthorized
                    return errors_list.unauthorized(res);
                }

                await family_group.update({
                    description: req.body.description,
                });

                return res.status(200).json({
                    success: true,
                    message: req.params.family_group_name + " was updated",
                });
                
            } catch (error) {
                return errors_list.general(res, error);
            }
        }
    )

router.post('/:family_group_name/request-from-manager', //checkAuth,
    
    celebrate({
        params: Joi.object().keys({
            family_group_name: Joi.string().required().min(3).max(30),
        }),
        body: RequestValidation.family_groups_manager_request_schema,
    }), 

    async function (req, res){
        try{
            //check if there are duplicate ids listed
            if(hasDuplicates(req.body.EP_ids) || hasDuplicates(req.body.resident_ids) || hasDuplicates(req.body.EPAU_ids)|| hasDuplicates(req.body.ENPAU_ids)){
                return errors_list.duplicate_ids(res);
            }

            const family_group = await FamilyGroupSQL.findByPk(     //fetch family group
                req.params.family_group_name,
                {
                    include: [
                        {model: EPSQL},
                        {model: EPAUSQL},
                        {model: ENPAUSQL},
                        {model: ResidentSQL},
                    ]
                }
            ); 
            if(!family_group){
                return errors_list.family_group_with_name_not_found(res, req.params.family_group_name);
            }

            if(req.userData.user_type !== global.EPAU || req.userData.userID !== family_group.managerId){  // check identity
                console.log('You are not manager!');
                return errors_list.unauthorized(res);
            }

            //create the request
            let new_requests = [];
            let result, not_found, already_invited, already_requested;
            
            //send requests to EPAUs overlooking the listed EPs
            not_found = await checkNotExists(req.body.EP_ids, EPSQL);
            if(not_found){return errors_list.one_or_more_not_found(res, global.EP);}
            
            //check that no EP has been already invited to join the group
            already_invited = await checkAlreadyInvitedByManager(req.params.family_group_name, req.body.EP_ids, global.EP);
            if(already_invited){return errors_list.already_invited(res, global.EP);}

            //check that no EP has already requested to join the group
            already_requested = await checkAlreadyRequestedToJoin(req.params.family_group_name, req.body.EP_ids, global.EP);
            if(already_requested){return errors_list.already_requested_to_join_with_type(res, global.EP);}

            //check that no EP is already in the group
            if(!noneContained(req.body.EP_ids, family_group.EPs)){
                return errors_list.already_joined(res, global.EP);
            }

            //create the new requests to be stored in database
            req.body.EP_ids.forEach( (id) => {
                new_requests.push({
                    outsiderType: global.EP,
                    outsiderId: id,
                    fromManager: true,
                    fromOutsider: false,
                    status: 'pending',
                    familyGroupName: req.params.family_group_name,
                });
            });
            
            //send requests to EPAUs overlooking the listed residents

            //make sure that all listed residents exist
            not_found = await checkNotExists(req.body.resident_ids, ResidentSQL);
            if(not_found){return errors_list.one_or_more_not_found(res, global.resident);}
            
            //check that no resident has been already invited to join the group
            already_invited = await checkAlreadyInvitedByManager(req.params.family_group_name, req.body.resident_ids, global.resident);
            if(already_invited){return errors_list.already_invited(res, global.resident);}

            //check that no resident has already requested to join the group
            already_requested = await checkAlreadyRequestedToJoin(req.params.family_group_name, req.body.resident_ids, global.resident);
            if(already_requested){return errors_list.already_requested_to_join_with_type(res, global.resident);}

            //check that no resident is already in the group
            if(!noneContained(req.body.resident_ids, family_group.residents)){
                return errors_list.already_joined(res, global.resident);
            }

            //create the requests to be stored later
            req.body.resident_ids.forEach( (id) => {
                new_requests.push({
                    outsiderType: global.resident,
                    outsiderId: id,
                    fromManager: true,
                    fromOutsider: false,
                    status: 'pending',
                    familyGroupName: req.params.family_group_name,
                });
            });
            
            //send requests to listed EPAUs

            //check that all the listed EPAUs exist in database
            not_found = await checkNotExists(req.body.EPAU_ids, EPAUSQL);
            if(not_found){return errors_list.one_or_more_not_found(res, global.EPAU);}
            
            //check that no EPAU has been already invited to join the group
            already_invited = await checkAlreadyInvitedByManager(req.params.family_group_name, req.body.EPAU_ids, global.EPAU);
            if(already_invited){return errors_list.already_invited(res, global.EPAU);}

            //check that no EPAU has already requested to join the group
            already_requested = await checkAlreadyRequestedToJoin(req.params.family_group_name, req.body.EPAU_ids, global.EPAU);
            if(already_requested){return errors_list.already_requested_to_join_with_type(res, global.EPAU);}

            //check that no EPAU is already in the group
            if(!noneContained(req.body.EPAU_ids, family_group.EPAUs)){
                return errors_list.already_joined(res, global.EPAU);
            }

            //create requests to be stored in database
            req.body.EPAU_ids.forEach( (id) => {
                new_requests.push({
                    outsiderType: global.EPAU,
                    outsiderId: id,
                    fromManager: true,
                    fromOutsider: false,
                    status: 'pending',
                    familyGroupName: req.params.family_group_name,
                });
            }); 
            
            //send requests to listed ENPAUs

            //check that all listed ENPAUs exist in database
            not_found = await checkNotExists(req.body.ENPAU_ids, ENPAUSQL);
            if(not_found){return errors_list.one_or_more_not_found(res, global.ENPAU);}
            
            //check that no ENPAU has been already invited to join the group
            already_invited = await checkAlreadyInvitedByManager(req.params.family_group_name, req.body.ENPAU_ids, global.ENPAU);
            if(already_invited){return errors_list.already_invited(res, global.ENPAU);}

            //check that no ENPAU has already requested to join the group
            already_requested = await checkAlreadyRequestedToJoin(req.params.family_group_name, req.body.ENPAU_ids, global.ENPAU);
            if(already_requested){return errors_list.already_requested_to_join_with_type(res, global.ENPAU);}

            //check that no ENPAU is already in the family group
            if(!noneContained(req.body.ENPAU_ids, family_group.ENPAUs)){
                return errors_list.already_joined(res, global.ENPAU);
            }

            //create requests to be stored in database
            req.body.ENPAU_ids.forEach( (id) => {
                new_requests.push({
                    outsiderType: global.ENPAU,
                    outsiderId: id,
                    fromManager: true,
                    fromOutsider: false,
                    status: 'pending',
                    familyGroupName: req.params.family_group_name,
                });
            });
            
            // Success! everyone was found
            await FamilyGroupRequestSQL.bulkCreate(new_requests);

            return res.status(200).json({
                success: true,
                message: "The listed members were invited to join the family group",
            });

        } catch (error) {
            return errors_list.general(res, error);
        }
    }
)

router.put('/:requestId/accept-request-from-manager', checkAuth,

    celebrate({
        params: Joi.object().keys({
            requestId: Joi.string().guid(),
        }),
    }),

    async function(req, res){

        try{
            //fetch the request 
            const request = await FamilyGroupRequestSQL.findByPk(req.params.requestId);
            if(!request){ return errors_list.request_not_found(res, req.params.requestId); }

            //fetch the family group
            const family_group = await FamilyGroupSQL.findByPk(     //fetch family group
                request.familyGroupName,
                {
                    include: [
                        {model: EPSQL},
                        {model: EPAUSQL},
                        {model: ENPAUSQL},
                        {model: ResidentSQL},
                    ]
                }
            ); 
            if(!family_group){ return errors_list.family_group_with_name_not_found(res, request.familyGroupName); }

            //check that it is a request from the manager
            if( !(request.fromManager) ){ return errors_list.request_not_from_manager(res); }

            //check that it is an open request
            if(request.status !== 'pending'){ return errors_list.request_not_open(res);}

            //permission checking
            if(req.userData.user_type === global.system){
                let existence_error = await errorExistenceFamilyGroupRoles(request.outsiderType, request.outsiderId, res);
                if(existence_error){ return existence_error; }

            } else {
                let permission_error = await errorExistenceOrHandlingPermission(request.outsiderType, request.outsiderId, req.userData.userID, res);
                if(permission_error){ return permission_error; }
            }
            
            //check if the person is already in the group somehow
            let already_joined_error = await errorAlreadyInGroup(request.outsiderType, request.outsiderId, family_group, res);
            if(already_joined_error){ return already_joined_error; }
            
            //add person to family group
            if(request.outsiderType === global.EP){
                await FamilyGroupJunctionSQLs.FamilyGroupEP.create({
                    familyGroupName: request.familyGroupName,
                    EPId: request.outsiderId,
                })

            } else if(request.outsiderType === global.resident){
                await FamilyGroupJunctionSQLs.FamilyGroupResident.create({
                    familyGroupName: request.familyGroupName,
                    residentId: request.outsiderId,
                });

            } else if(request.outsiderType === global.EPAU){
                await FamilyGroupJunctionSQLs.FamilyGroupEPAU.create({
                    familyGroupName: request.familyGroupName,
                    EPAUId: request.outsiderId,
                });

            } else if(request.outsiderType === global.ENPAU){
                await FamilyGroupJunctionSQLs.FamilyGroupENPAU.create({
                    familyGroupName: request.familyGroupName,
                    ENPAUId: request.outsiderId,
                });

            } else {
                return errors_list.unknown_outsider_type(res);
            }

            //change request status and return success
            await request.update({
                status: 'accepted',
            });

            return res.status(200).json({
                success: true,
                message: "The person is now a part of the family group",
            });
    
        } catch (error){
            console.log(error);
            return errors_list.general(res, error);
        }
    }
);

router.put('/:requestId/reject-request-from-manager', checkAuth,

    celebrate({
        params: Joi.object().keys({
            requestId: Joi.string().guid(),
        }),
    }),

    async function(req, res){
        try{
            //fetch the request 
            const request = await FamilyGroupRequestSQL.findByPk(req.params.requestId);
            if(!request){ return errors_list.request_not_found(res, req.params.requestId); }

            //fetch the family group
            const family_group = await FamilyGroupSQL.findByPk(     //fetch family group
                request.familyGroupName,
                {
                    include: [
                        {model: EPSQL},
                        {model: EPAUSQL},
                        {model: ENPAUSQL},
                        {model: ResidentSQL},
                    ]
                }
            );
            if(!family_group){ return errors_list.family_group_with_name_not_found(res, request.familyGroupName); }

            //check that it is a request from the manager
            if( !(request.fromManager) ){ return errors_list.request_not_from_manager(res); }

            //check that it is an open request
            if(request.status !== 'pending'){ return errors_list.request_not_open(res);}

            //permission checking
            if(req.userData.user_type === global.system){
                let existence_error = await errorExistenceFamilyGroupRoles(request.outsiderType, request.outsiderId, res);
                if(existence_error){ return existence_error; }

            } else {
                let permission_error = await errorExistenceOrHandlingPermission(request.outsiderType, request.outsiderId, req.userData.userID, res);
                if(permission_error){ return permission_error; }
            }
            
            //check if the person is already in the group somehow
            let already_joined_error = await errorAlreadyInGroup(request.outsiderType, request.outsiderId, family_group, res);
            if(already_joined_error){ return already_joined_error; }
            
            //change request status and return success
            await request.update({
                status: 'rejected',
            });

            return res.status(200).json({
                success: true,
                message: "The request has been declined",
            });
    
        } catch (error){
            console.log(error);
            return errors_list.general(res, error);
        }
    }
);

router.delete('/:requestId/cancel-request-from-manager', checkAuth,

    celebrate({
        params: Joi.object().keys({
            requestId: Joi.string().guid(),
        }),
    }),

    async function (req, res){
        try{
            //fetch the request 
            const request = await FamilyGroupRequestSQL.findByPk(req.params.requestId);
            if(!request){ return errors_list.request_not_found(res, req.params.requestId); }

            //fetch the family group
            const family_group = await FamilyGroupSQL.findByPk(request.familyGroupName);
            if(!family_group){ return errors_list.family_group_with_name_not_found(res, request.familyGroupName); }

            //check that it is a request from the manager
            if( !(request.fromManager) ){ return errors_list.request_not_from_manager(res); }

            //check that it is an open request
            if(request.status !== 'pending'){ return errors_list.request_not_open(res);}

            //check that the user is the family group manager
            if(req.userData.user_type !== global.system && (req.userData.user_type !== global.EPAU || req.userData.userID !== family_group.managerId)){ console.log('you are not the manager');
                return errors_list.unauthorized(res);
            }

            //cancel the request
            await request.update({
                status: 'cancelled',
            });

            return res.status(200).json({
                success: true,
                message: "The request has been cancelled",
            });

        } catch (error){
            return errors_list.general(res, error);
        }
    }
);

router.post('/:family_group_name/request-from-outsider', checkAuth,

    celebrate({
        params: Joi.object().keys({
            family_group_name: Joi.string().required().min(3).max(30),
        }),
        body: RequestValidation.family_groups_outsider_request_schema,
    }),

    async function (req, res){
        try{
            //fetch family group
            const family_group = await FamilyGroupSQL.findByPk(     //fetch family group
                req.params.family_group_name,
                {
                    include: [
                        {model: EPSQL},
                        {model: EPAUSQL},
                        {model: ENPAUSQL},
                        {model: ResidentSQL},
                    ]
                }
            ); 
            if(!family_group){
                return errors_list.family_group_with_name_not_found(res, req.params.family_group_name);
            }

            //permission checking
            if(req.userData.user_type === global.system){
                let existence_error = await errorExistenceFamilyGroupRoles(req.body.outsider_type, req.body.outsider_id, res);
                if(existence_error){ return existence_error; }

            } else {
                let permission_error = await errorExistenceOrHandlingPermission(req.body.outsider_type, req.body.outsider_id, req.userData.userID, res);
                if(permission_error){ return permission_error; }
            }
            
            //check if the person is already in the group somehow
            let already_joined_error = await errorAlreadyInGroup(req.body.outsider_type, req.body.outsider_id, family_group, res);
            if(already_joined_error){ return already_joined_error; }
            
            //check if there is already an active request
            let already_requested = await checkAlreadyRequestedToJoin(req.params.family_group_name, [req.body.outsider_id], req.body.outsider_type);
            if(already_requested){ return errors_list.already_requested_to_join(res); }

            //check if the manager has already sent this outsider a request 
            let received_request = await checkAlreadyInvitedByManager(req.params.family_group_name, [req.body.outsider_id], [req.body.outsider_type]);
            if(received_request){ return errors_list.you_are_already_invited(res); }

            //create and store the new request
            let new_request = await FamilyGroupRequestSQL.create({
                outsiderType: req.body.outsider_type,
                outsiderId: req.body.outsider_id,
                fromManager: false,
                fromOutsider: true,
                status: 'pending',
                familyGroupName: req.params.family_group_name,
            });

            return res.status(200).json({
                success: true,
                message: "The request has been sent to the family group",
                request_id: new_request.id,
            });

        } catch(error){
            console.log(error);
            return errors_list.general(res, error);
        }
    }
);

//only family group manager can accept these requests
router.put('/:requestId/accept-request-from-outsider', checkAuth,

    celebrate({
        params: Joi.object().keys({
            requestId: Joi.string().guid(),
        }),
    }),

    async function (req, res){
        try{
            //fetch the request 
            const request = await FamilyGroupRequestSQL.findByPk(req.params.requestId);
            if(!request){ return errors_list.request_not_found(res, req.params.requestId); }

            //fetch the family group
            const family_group = await FamilyGroupSQL.findByPk(     //fetch family group
                request.familyGroupName,
                {
                    include: [
                        {model: EPSQL},
                        {model: EPAUSQL},
                        {model: ENPAUSQL},
                        {model: ResidentSQL},
                    ]
                }
            );
            if(!family_group){ return errors_list.family_group_with_name_not_found(res, request.familyGroupName); }

            //check that it is a request from an outsider
            if( !(request.fromOutsider) ){ return errors_list.request_not_from_outsider(res); }

            //check that it is an open request
            if(request.status !== 'pending'){ return errors_list.request_not_open(res);}

            //check that the user is the family group manager
            if(req.userData.user_type !== global.system && (req.userData.user_type !== global.EPAU || req.userData.userID !== family_group.managerId)){ console.log('you are not the manager');
                return errors_list.unauthorized(res);
            }

            //check if person is already in the group somehow
            let error = await errorAlreadyInGroup(request.outsiderType, request.outsiderId, family_group, res);
            if(error){ return error; }

            //check the outsider exists and add them to family group
            if(request.outsiderType === global.EP){
                const ep = await EPSQL.findByPk(request.outsiderId);
                if(!ep){ return errors_list.EP_not_found(res, request.EPId); }

                await family_group.addEP(ep);

            } else if(request.outsiderType === global.resident){
                const resident = await ResidentSQL.findByPk(request.outsiderId);
                if(!resident){ return errors_list.resident_not_found(res, request.outsiderId); }

                await family_group.addResident(resident);

            } else if(request.outsiderType === global.EPAU){
                const epau = await EPAUSQL.findByPk(request.outsiderId);
                if(!epau){ return errors_list.EPAU_not_found(res, request.outsiderId); }

                await family_group.addEPAU(epau);

            } else if(request.outsiderType === global.ENPAU){
                const enpau = await ENPAUSQL.findByPk(request.outsiderId);
                if(!enpau){ return errors_list.ENPAU_not_found(res, request.outsiderId); }

                await family_group.addENPAU(enpau);

            } else {
                return errors_list.unknown_outsider_type(res);
            }

            await request.update({
                status: 'accepted',
            });

            return res.status(200).json({
                success: true,
                message: "The requester is now a part of the family group",
            });

        } catch (error){
            return errors_list.general(res, error);
        }
    }
);

//only family group manager can reject these requests
router.put('/:requestId/reject-request-from-outsider', checkAuth,

    celebrate({
        params: Joi.object().keys({
            requestId: Joi.string().guid(),
        }),
    }),

    async function (req, res){
        try{
            //fetch the request 
            const request = await FamilyGroupRequestSQL.findByPk(req.params.requestId);
            if(!request){ return errors_list.request_not_found(res, req.params.requestId); }

            //fetch the family group
            const family_group = await FamilyGroupSQL.findByPk(     //fetch family group
                request.familyGroupName,
                {
                    include: [
                        {model: EPSQL},
                        {model: EPAUSQL},
                        {model: ENPAUSQL},
                        {model: ResidentSQL},
                    ]
                }
            );
            if(!family_group){ return errors_list.family_group_with_name_not_found(res, request.familyGroupName); }

            //check that it is a request from an outsider
            if( !(request.fromOutsider) ){ return errors_list.request_not_from_outsider(res); }

            //check that it is an open request
            if(request.status !== 'pending'){ return errors_list.request_not_open(res);}

            //check that the user is the family group manager
            if(req.userData.user_type !== global.system && (req.userData.user_type !== global.EPAU || req.userData.userID !== family_group.managerId)){ console.log('you are not the manager');
                return errors_list.unauthorized(res);
            }

            //check that the outsider is not already in the family group
            let error = await errorAlreadyInGroup(request.outsiderType, request.outsiderId, family_group, res);
            if(error){ return error; }

            //reject the request
            await request.update({
                status: 'rejected',
            });

            return res.status(200).json({
                success: true,
                message: "The request has been declined",
            });

        } catch (error){
            return errors_list.general(res, error);
        }
    }
);

router.delete('/:requestId/cancel-request-from-outsider', checkAuth,

    celebrate({
        params: Joi.object().keys({
            requestId: Joi.string().guid(),
        }),
    }),

    async function (req, res){
        try{
            //fetch the request 
            const request = await FamilyGroupRequestSQL.findByPk(req.params.requestId);
            if(!request){ return errors_list.request_not_found(res, req.params.requestId); }

            //fetch the family group
            const family_group = await FamilyGroupSQL.findByPk(     //fetch family group
                request.familyGroupName,
                {
                    include: [
                        {model: EPSQL},
                        {model: EPAUSQL},
                        {model: ENPAUSQL},
                        {model: ResidentSQL},
                    ]
                }
            ); 
            if(!family_group){ return errors_list.family_group_with_name_not_found(res, request.familyGroupName); }

            //check that it is a request from the manager
            if( !(request.fromOutsider) ){ return errors_list.request_not_from_outsider(res); }

            //check that it is an open request
            if(request.status !== 'pending'){ return errors_list.request_not_open(res);}

            //permission checking
            if(req.userData.user_type === global.system){
                let existence_error = await errorExistenceFamilyGroupRoles(request.outsiderType, request.outsiderId, res);
                if(existence_error){ return existence_error; }

            } else {
                let permission_error = await errorExistenceOrHandlingPermission(request.outsiderType, request.outsiderId, req.userData.userID, res);
                if(permission_error){ return permission_error; }
            }
            
            //cancel the request
            await request.update({
                status: 'cancelled',
            });

            return res.status(200).json({
                success: true,
                message: "The request has been cancelled",
            });

        } catch (error){
            return errors_list.general(res, error);
        }
    }
);

router.delete('/:family_group_name/remove-members', checkAuth,

    celebrate({
        params: Joi.object().keys({
            family_group_name: Joi.string().required().min(3).max(30),
        }),
        body: RequestValidation.family_groups_DELETE_remove_members_schema,
    }), 

    async function(req, res) {
        try{

            //check if there are duplicate ids listed
            if(hasDuplicates(req.body.EP_ids) || hasDuplicates(req.body.resident_ids) || hasDuplicates(req.body.EPAU_ids)|| hasDuplicates(req.body.ENPAU_ids)){
                return errors_list.duplicate_ids(res);
            }

            const family_group = await FamilyGroupSQL.findByPk(req.params.family_group_name);   // fetch family group
            if (!family_group) {return errors_list.family_group_with_name_not_found(res, req.params.family_group_name);}

            if (req.userData.user_type === global.system) {     //Centivizer admin have permission to remove people
                
            } else if (req.userData.user_type === global.EPAU) { //check that they are the manager
                if(family_group.managerId !== req.userData.userID){ 
                    //check if the only people they are trying to remove are themself and the profiles under them

                    //ENPAUs definitely not allowed
                    if(req.body.ENPAU_ids.length !== 0){ return errors_list.cannot_remove_type(res, global.ENPAU); }

                    //ENPAUs: only themself if any
                    if(req.body.EPAU_ids.length > 1 || (req.body.EPAU_ids.length === 1 && req.body.EPAU_ids[0] !== req.userData.userID)){
                        return errors_list.cannot_remove_type(res, global.EPAU);
                    }

                    //check if they are in charge of all the profiles to remove
                    let requester = await EPAUSQL.findByPk(req.userData.userID);
                    console.log(requester);
                    if(!requester){ return errors_list.EPAU_not_found(res, req.userData.userID);}

                    //check through all the EPs
                    const requester_eps = await requester.getEPs();
                    let found, all_found = true;

                    for(let i = 0; i < req.body.EP_ids.length; i++){
                        found = false;
                        for(let j = 0; j < requester_eps.length; j++){
                            if(req.body.EP_ids[i] === requester_eps[j].id){
                                found = true;
                                break;
                            }
                        }
                        if(!found){ return errors_list.cannot_remove_type(res, global.EP); }
                    }
                    
                    //check through all the Residents
                    const requester_residents = await requester.getResidents();
                    all_found = true;

                    for(let i = 0; i < req.body.resident_ids.length; i++){
                        found = false;
                        for(let j = 0; j < requester_residents.length; j++){
                            if(req.body.resident_ids[i] === requester_residents[j].id){
                                found = true;
                                break;
                            }
                        }
                        if(!found){ return errors_list.cannot_remove_type(res, global.resident); }
                    }

                }
                //if they are the manager, they can remove anyone they want
                    
            } else if (req.userData.user_type === global.ENPAU){
                //check if the only person they are trying to remove is themself
                if(req.body.EP_ids.length > 0){ return errors_list.cannot_remove_type(res, global.EP);}

                if(req.body.resident_ids.length > 0){ return errors_list.cannot_remove_type(res, global.resident);}

                if(req.body.EPAU_ids.length > 0){ return errors_list.cannot_remove_type(res, global.EPAU);}

                if(req.body.ENPAU_ids.length > 1){ return errors_list.cannot_remove_type(res, global.ENPAU);}

                if(req.body.ENPAU_ids.length === 1 && req.body.ENPAU_ids[0] !== req.userData.userID){ 
                    return errors_list.cannot_remove_type(res, global.ENPAU);
                }

            } else {    //unauthorized
                return errors_list.unauthorized(res);
            }

            //go through each id in the delete list, check if the id indeed belongs to this group
            let unknown_id, verified, missed, missedId;
            
            //EP_ids list
            let family_group_eps = await family_group.getEPs();
            missed = false;
            req.body.EP_ids.forEach( (id) => {
                verified = false;
                family_group_eps.forEach( (item) => {
                    if(id === item.id){
                        verified = true;
                    }
                });
                if(!verified){
                    missed = true;
                    missedId = id;
                    return;
                }
            });
            if(missed){return errors_list.EP_not_in_family_group(res, missedId);}

            //EPAU_ids list
            //also need to check that the manager is not deleting themself
            let family_group_epaus = await family_group.getEPAUs();
            missed = false;
            let containsSelf = false;
            req.body.EPAU_ids.forEach( (id) => {
                verified = false;
                family_group_epaus.forEach( (item) => {
                    if(id === item.id){
                        verified = true;
                    }
                    if(id === family_group.managerId){   //cannot delete yourself
                        containsSelf = true;
                    }
                });
                if(!verified){
                    missed = true;
                    missedId = id;
                    return;
                }
                if(containsSelf){
                    return;
                }
            });
            if(missed){return errors_list.EPAU_not_in_family_group(res, missedId);}
            if(containsSelf){return errors_list.cannot_remove_self(res);}

            //ENPAU_ids list
            let family_group_enpaus = await family_group.getENPAUs();
            missed = false;
            req.body.ENPAU_ids.forEach( (id) => {
                verified = false;
                family_group_enpaus.forEach( (item) => {
                    if(id === item.id){
                        verified = true;
                    }
                })
                if(!verified){
                    missed = true;
                    missedId = id;
                    return;
                }
            });
            if(missed){return errors_list.ENPAU_not_in_family_group(res, missedId);}

            //resident_ids list
            let family_group_residents = await family_group.getResidents();
            missed = false;
            req.body.resident_ids.forEach( (id) => {
                verified = false;
                family_group_residents.forEach( (item) => {
                    if(id === item.id){
                        verified = true;
                    }
                })
                if(!verified){
                    missed = true;
                    missedId = id;
                    return;
                }
            });
            if(missed){return errors_list.resident_not_in_family_group(res, missedId);}

            //all verified, can remove above members

            //remove EPs
            await FamilyGroupJunctionSQLs.FamilyGroupEP.destroy({
                where: {
                    [Op.and]: [
                        {familyGroupName: req.params.family_group_name},
                        {EPId: req.body.EP_ids},
                    ]
                }
            });
            
            // //remove EPAUs
            await FamilyGroupJunctionSQLs.FamilyGroupEPAU.destroy({
                where: {
                    [Op.and]: [
                        {familyGroupName: req.params.family_group_name},
                        {EPAUId: req.body.EPAU_ids},
                    ]
                }
            })

            await FamilyGroupJunctionSQLs.FamilyGroupENPAU.destroy({
                where: {
                    [Op.and]: [
                        {familyGroupName: req.params.family_group_name},
                        {ENPAUId: req.body.ENPAU_ids},
                    ]
                }
            });

            await FamilyGroupJunctionSQLs.FamilyGroupResident.destroy({
                where: {
                    [Op.and]: [
                        {familyGroupName: req.params.family_group_name},
                        {residentId: req.body.resident_ids},
                    ]
                }
            });

            return res.status(200).json({
                success: true,
                message: "The listed members were removed from " + req.params.family_group_name,
            });
            
        } catch (error) {
            console.log(error);
            return errors_list.general(res, error);
        }
    }
)

//get family group requests linked to an individual
router.get('/all-family-group-requests/:userType/:userID', checkAuth,

    celebrate({
        params: Joi.object().keys({
            userType: Joi.string().required(),
            userID: Joi.string().guid().required(),
        }),
    }),

    async function (req, res){

        try{
            //permission checking
            if(req.userData.user_type === global.system){
                let existence_error = await errorExistenceFamilyGroupRoles(req.params.userType, req.params.userID, res);
                if(existence_error){ return existence_error; }

            } else {
                let permission_error = await errorExistenceOrHandlingPermission(req.params.userType, req.params.userID, req.userData.userID, res);
                if(permission_error){ return permission_error; }
            }
            
            //fetch all the active requests received by this user from family group managers
            let requests = await FamilyGroupRequestSQL.findAll({
                where: {
                    [Op.and]: [
                        {outsiderType: req.params.userType},
                        {outsiderId: req.params.userID},
                    ]
                }
            });

            return res.status(200).json({
                success: true,
                family_group_requests: requests,
            });

        } catch(error){
            return errors_list.general(res, error);
        }
        
    }
);

//get family group requests linked to a family group
router.get('/manager-family-group-requests/:family_group_name', checkAuth,

    celebrate({
        params: Joi.object().keys({
            family_group_name: Joi.string().min(3).max(30).required(),
        }),
    }),

    async function (req, res){
        try{
            const family_group = await FamilyGroupSQL.findByPk(req.params.family_group_name, {
                include: {model: FamilyGroupRequestSQL}
            });
            if (!family_group) {return errors_list.family_group_with_name_not_found(res, req.params.family_group_name);}

            //check if user is the manager
            if(req.userData.user_type !== global.system && (req.userData.user_type !== global.EPAU || req.userData.userID !== family_group.managerId)){
                console.log('You are not manager!');
                return errors_list.unauthorized(res);
            }

            return res.status(200).json({
                success: true,
                family_group_requests: family_group.familyGroupRequests,
            });

        } catch(error){
            return errors_list.general(res, error);
        }
    }
);
module.exports = router;