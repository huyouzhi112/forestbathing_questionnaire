// Need to remember:
Paranoid cascade does not work

// Methods
EPAU1.getFriends()
- EPAU1.getEPAUs() 
// 1. special SQL query,
// 2. if made it so that two friendships for 1 pair of friends, then need double amount of calls
/*     EPAU1.getEPAUFriends()
    - EPAU1.addFriend(EPAU2)
    - EPAU2.addFriend(EPAU1)
    - EPAU1.removeFriend(EPAU2)
    - EPAU2.removeFriend(EPAU1) */
- EPAU1.getENPAUs()
- EPAU1.getEPs()
- EPAU1.getResidents()

Me.getAllFriends()
- search through 4 tables find{where:{userId:this.id}}
Me.getAllRequests()
- search through 4 tables find{where:{userId:this.id}}
Me.addFriend(friend)
- create row for 2 tables
Me.removeFriend(friend)
- remove row for 2 tables
Me.sendFriendRequestTo(receiver)
- create row for 2 tables
Me.respondToAFriendRequest(requestor, accepted)
- addFriend()
- edit row for 2 tables
Me.revokeRequestSentTo(receiver)
- edit row for 2 tables




EPAU1.addFriendRequest(EPAU, EP, ENPAU, resident)



EPAU1.acceptFriendRequest(EPAU,EP,ENPAU,resident)
EPAU1.rejectFriendRequest(EPAU,EP,ENPAU,resident)
EPAU1.removeFriend(EPAU,EP,ENPAU,resident)


EPAU.findAll({include:[{friends}]})