## **All requests must include Request Headers:**

| Header 	| Type 			| Description 										| Required |
| :---------: 	| :----: 		| :-----------: 									| :------: |
| Bearer 	|  	Authorization	| Automatically set once logged in, (must include token within Authorization Header)		| No  |


--------------------------
## API Endpoints

---
## System Admin Routes
### `GET` /api/systems
Get all system admins in the system

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {system_admin: systems} 	|
| 401 		  | Authorization Error 	| Unauthorized message if not system |
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |

[Go to Top](#api-endpoints)

### `DELETE` /api/systems/:systemID
Delete the system admin ID

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| message 	|
| 401 		  | Authorization Error 	| Unauthorized message if not system |
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |

[Go to Top](#api-endpoints)

### `POST` /api/systems/signup
Create new system admin account

**Request body:**
| Parameter 	| Type 			| Description| Required |
| :---------: 	| :----: 		| :-----------:| :------: |
| superPass     | String        | KJFDSOJFOIDSHOIHGEFONVCVOINOSOIXFDSJFDSOJ3532 | **Yes** |
| username 		| String 		| | **Yes**       |
| password 		| String 		| | **Yes**       |

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 201 		  | Success 		| JSON {message: 'System admin created successfully', id: researcher._id, username: researcher.username} 	|
| 400         | Bad request | {error: 'No username or password'} |
| 401 		  | Authorization Error 	| Unauthorized message if not include superPass |
| 500 		  | Internal error 	| Error Message from server |

[Go to Top](#api-endpoints)

---

## Session Routes
### `GET` /api/experiential_centivizer/
Get all sessions in database

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {sessions:sessions} 	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system or researcher|




[Go to Top](#api-endpoints)

### `POST` /api/experiential_centivizer/
Post a session

**Request body:**

| Parameter 	| Type 			| Description 										| Required |
| :---------: 	| :----: 		| :-----------: 									| :------: |
| user_id 	    | String 		| Automatically set once logged in, (must include token within Authorization Header)		| No  |
| dateTime 		| Date 		| Time that the game was played| No       |
| settings      | Object 		| Determine by Driving Simulator Team| No  |
| speedEngine 	| Object 		| Determine by Driving Simulator Team| No 	   |
| off_road 	    | Object Array 		| Determine by Driving Simulator Team| No  |
| time_stamps 	| Object Array 			| Determine by Driving Simulator Team| No       |
| NPCs 			|  Object Array 		| Determine by Driving Simulator Team| No       |
| speed_report 	|  Object Array 		|Determine by Driving Simulator Team	| No       |
| collisions 	|  Object Array 		| Determine by Driving Simulator Team| No 	   |
| input_aggregate 		| Object 	| Determine by Driving Simulator Team| No	   |
| interactions 	| Object 		| Determine by Driving Simulator Team		| No       |
| todo_info 	| Object 		| Determine by Driving Simulator Team				| No       |

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {msg:"Successfully posted session to your account"} 	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not user, resident, unuathorized|




[Go to Top](#api-endpoints)


### `GET` /api/experiential_centivizer/user/:userID
Get all sessions from a user

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {session:sessions} 	|
| 404 		  | Not found 		| Unable to fetch asset|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system, Linked account linked to user, or User of the session|




[Go to Top](#api-endpoints)

### `GET` /api/experiential_centivizer/resident/:residentID
Get all sessions from a resident

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {session:sessions} 	|
| 404 		  | Not found 		| Unable to fetch asset|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system, Linked account linked to resident, staff in charge group that resident is within, admin in charge of affiliation that resident is within, or Resident of the session|




[Go to Top](#api-endpoints)



### `GET` /api/experiential_centivizer/group/:groupID
Get all sessions from residents within a group

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {err,missing,residentIDS,sessions} 	|
| 404 		  | Not found 		| Unable to fetch asset|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system, staff in charge group, admin in charge of affiliation that group is within|




[Go to Top](#api-endpoints)



### `GET` /api/experiential_centivizer/affiliation/:affiliationID
Get all sessions from residents within an affiliation

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {err,missing,residentIDS,sessions} 	|
| 404 		  | Not found 		| Unable to fetch asset|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized  message if not system, admin in charge of affiliation|

### `GET` /api/experiential_centivizer/:sessionID
Get a specific session

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {err,missing,residentIDS,sessions} 	|
| 404 		  | Not found 		| Unable to fetch the asset:|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system, admin in charge of affiliation of resident, staff in charge of group that resident is within, linked account linked with user or resident, resident or user of the session.|


[Go to Top](#api-endpoints)


-------------------------

## Researcher Routes
### `GET` /api/researchers/
Get all researchers

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {researcher:researchers} 	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system|

[Go to Top](#api-endpoints)

### `GET` /api/researchers/:researcherID
Get specific researcher

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {researcher:researcher} 	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system or the researcher being queried|

[Go to Top](#api-endpoints)


### `PUT` /api/researchers/:researcherID
Edit some properties of a researcher account

**Request body:**

| Parameter 	| Type 			| Description| Required |
| :---------: 	| :----: 		| :-----------:| :------: |
| first_name 	| String 		| First name		| No  |
| last_name 		| String 		| Last name| No       |

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {researcher:researcher} 	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system or reseracher being queried|

[Go to Top](#api-endpoints)


### `DELETE` /api/researchers/:researcherID
Delete a researcher account

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {msg: message: 'Researcher ID: ' + researcher._id + ' deleted successfully'} 	|
| 404 		  | Not found 		| Unable to delete asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system|

[Go to Top](#api-endpoints)

### `POST` /api/researchers/signup
Create a new researcher account 

**Request body:**

| Parameter 	| Type 			| Description| Required |
| :---------: 	| :----: 		| :-----------:| :------: |
| first_name 	| String 		| First name		| **Yes**  |
| last_name 		| String 		| Last name| **Yes**       |
| username 		| String 		| Last name| **Yes**       |
| password 		| String 		| Last name| **Yes**       |
| (unique) email 		| String 		| Last name| **Yes**       |
| description 		| String 		| Last name| No       |

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {message: 'Research created successfully', id: researcher._id, username: researcher.username} 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system|

[Go to Top](#api-endpoints)


### `POST` /api/researchers/login
Login to researcher account 

**Request body:**

| Parameter 	| Type 			| Description| Required |
| :---------: 	| :----: 		| :-----------:| :------: |
| username 		| String 		| Last name| **Yes**       |
| password 		| String 		| Last name| **Yes**       |

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {token: token,expiresIn: 3600,userId: user._id}} 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if password doesnt match username|

[Go to Top](#api-endpoints)


### `GET` /api/researchers/resident_data/peddler
Get CSV for all session data of each game

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| route to send make a get request to static csv files from server (still need to be authenticated), Will update everyday	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system or researcher|

[Go to Top](#api-endpoints)

---

## Admin Routes
### `GET` /api/admins/
Get all admins

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {admin:admin} 	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system|

[Go to Top](#api-endpoints)

### `GET` /api/admins/:adminID
Get specific admin

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {admin:admin} 	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system or the admin being queried|




[Go to Top](#api-endpoints)


### `PUT` /api/admins/:adminID
Edit some properties of an admin account

**Request body:**

| Parameter 	| Type 			| Description| Required |
| :---------: 	| :----: 		| :-----------:| :------: |
| first_name 	| String 		| First name		| No  |
| last_name 		| String 		| Last name| No       |
| middle_name 		| String 		| Middle name| No       |
| Age 		| Number 		| Age | No       |
| Birthday 		| String 		| Birthday | No       |
| Gender 		| Number 		| Birthday | No       |
| Country 		| Number 		| Birthday | No       |
| Photo 		| String Array 		| Photo paths, not done yet | No       |
| Birthday 		| Number 		| Birthday | No       |
| Birthday 		| Number 		| Birthday | No       |


**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {admin:admin} 	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system or reseracher being queried|

[Go to Top](#api-endpoints)


### `DELETE` /api/admins/:adminID
Delete a researcher account

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {msg: message: 'Researcher ID: ' + researcher._id + ' deleted successfully'} 	|
| 404 		  | Not found 		| Unable to delete asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system|

[Go to Top](#api-endpoints)


### `POST` /api/researchers/signup
Create a new researcher account 

**Request body:**
| Parameter 	| Type 			| Description| Required |
| :---------: 	| :----: 		| :-----------:| :------: |
| first_name 	| String 		| First name		| **Yes**  |
| last_name 		| String 		| Last name| **Yes**       |
| username 		| String 		| Last name| **Yes**       |
| password 		| String 		| Last name| **Yes**       |
| (unique) email 		| String 		| Last name| **Yes**       |
| description 		| String 		| Last name| No       |

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {message: 'Research created successfully', id: researcher._id, username: researcher.username} 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system|

[Go to Top](#api-endpoints)


### `POST` /api/researchers/login
Login to researcher account 

**Request body:**
| Parameter 	| Type 			| Description| Required |
| :---------: 	| :----: 		| :-----------:| :------: |
| username 		| String 		| Last name| **Yes**       |
| password 		| String 		| Last name| **Yes**       |

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {token: token,expiresIn: 3600,userId: user._id}} 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if password doesnt match username|

[Go to Top](#api-endpoints)

### `GET` /api/researchers/resident_data/peddler
Get CSV for all session data of each game

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| route to send make a get request to static csv files from server (still need to be authenticated), Will update everyday	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system or researcher|

[Go to Top](#api-endpoints)

---

## Affiliation Routes
### `GET` /api/affiliations
Get all affiliations in the system

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {affiliation: affiliation}	|
| 401 		  | Authorization Error 	| Unauthorized message if not system |
| 500 		  | Internal error 	| Error Message from server |

[Go to Top](#api-endpoints)

### `POST` /api/affiliations
Create new affiliation

**Request body:**
| Parameter 	| Type 			| Description| Required |
| :---------: 	| :----: 		| :-----------:| :------: |
| affiliation_name    | String 	| Last name    | **Yes**       |
| address 		| String 		| Last name    | **Yes**       |
| num_of_units  | Number        | Number of people in this affiliation                  | No |
| num_of_ppl_dementia | Number  | Number of people who is dementia in this affiliation  | No |
| admin_id            | String  | Admin in charge in this affiliation                   | No |
| staff_ids           | Array   | All staffs belong to this affiliation                 | No |
| resident_ids        | Array   | All residents belong to this affiliation              | No |
| groups_ids          | Array   | All groups belong to this affiliation                 | No |
| linked_account_ids  | Array   | All linked accounts (caregivers, family members) who have access to the residents in this affiliation | No |

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {} 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system or admin |

[Go to Top](#api-endpoints)

### `GET` /api/affiliations/:affiliation_id
Get the info of this affiliation

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {affiliation: affiliation} 	|
| 401 		  | Authorization Error 	| Unauthorized message if not system or admin in charge of this affiliation |
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |

[Go to Top](#api-endpoints)

### `PUT` /api/affiliations/:affiliation_id
Update info of this affiliation

**Request body:**
Same as the [`POST` /api/affiliations/](#post-apiaffiliations)

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {affiliation: affiliation} 	|
| 401 		  | Authorization Error 	| Unauthorized message if not system or admin in charge of this affiliation |
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |

[Go to Top](#api-endpoints)

### `DELETE` /api/affiliations/:affiliation_id
Delete this affiliation

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| message 	|
| 401 		  | Authorization Error 	| Unauthorized message if not system or admin in charge of this affiliation |
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |

[Go to Top](#api-endpoints)

### `GET` /api/affiliations/:affilition_id/admin
Get the admin of this affiliation

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {admin:admin} 	|
| 401 		  | Authorization Error 	| Unauthorized message if not system or admin in charge of this affiliation |
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |

[Go to top](#api-endpoints)

### `GET` /api/affiliations/:affiliation_id/residents
Get all staffs in this affiliation

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {admin:admin} 	|
| 401 		  | Authorization Error 	| Unauthorized message if not system or admin or staff in charge of this affiliation |
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |

[Go to Top](#api-endpoints)

### `GET` /api/affiliations/:affiliation_id/staffs
Get all staffs in this affiliation

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {staff: staff} 	|
| 401 		  | Authorization Error 	| Unauthorized message if not system or admin or staff in charge of this affiliation |
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |

[Go to Top](#api-endpoints)

### `GET` /api/affiliations/:affiliation_id/groups
Get all groups in this affiliation

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {group: group} 	|
| 401 		  | Authorization Error 	| Unauthorized message if not system or admin in charge of this affiliation |
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |

[Go to Top](#api-endpoints)

---

## Group Routes
### `GET` /api/groups
Get all groups in the system

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {group: group} 	|
| 401 		  | Authorization Error 	| Unauthorized message if not system |
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |

[Go to Top](#api-endpoints)

### `POST` /api/groups
Create new group

[Go to Top](#api-endpoints)

### `GET` /api/groups/:groupID
Get the specific group

[Go to Top](#api-endpoints)

### `PUT` /api/groups/:groupID
Update info of this group

[Go to Top](#api-endpoints)

### `DELETE` /api/groups/:groupID
Delete this group

[Go to Top](#api-endpoints)

### `POST` /api/groups/:groupID/residents/:residentID

[Go to Top](#api-endpoints)

### `DELETE` /api/groups/:groupID/residents/:residentID

[Go to Top](#api-endpoints)

### `POST` /api/groups/:groupID/staffs/:staffID

[Go to Top](#api-endpoints)

### `DELETE` /api/groups/:groupID/staffs/:staffID

[Go to Top](#api-endpoints)