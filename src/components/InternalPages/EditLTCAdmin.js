import React, { useState, useRef, useEffect} from 'react'


export default function EditLTCAdmin(props) {
    const [adminArr, setAdminArr] = useState([]);
    const [adminEmail, setAdminEmail] = useState("");
    const [location, setLocation] = useState("");
    const [adminType, setAdminType] = useState("");
    const [locations, setLocations] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(5);

    const [username, setUsername] = useState("");
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");

    const getLocationAcronymn = async (id) => {
      let loc = await fetch(global.config.BACKEND_URL + "getLocation/" + id
              , {
                  method: "GET",
                  mode: 'cors', // no-cors, cors, *same-origin
                  cache: 'no-cache', // *default, no-cache, reload, force-cache, only-if-cached
                  credentials: 'same-origin', // include, *same-origin, omit
                  headers: {
                      'Content-Type': 'application/json',
                      'Authorization': props.token,
                      // 'Content-Type': 'application/x-www-form-urlencoded',
                  },
                  redirect: 'follow', // manual, *follow, error
                  referrer: 'no-referrer'
              }).then( response => response.json());
       return loc.location.acronym;
  }

    async function getAdmins() {
        try {
            console.log(props)
            let response = await fetch(global.config.BACKEND_URL + "braintagger/ltc/admin/getAllAdminUser/", {
                method: 'GET',
                mode: 'cors', // no-cors, cors, *same-origin
                cache: 'no-cache', // *default, no-cache, reload, force-cache, only-if-cached
                credentials: 'same-origin', // include, *same-origin, omit
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': props.token,
                    // 'Content-Type': 'application/x-www-form-urlencoded',
                },
                redirect: 'follow', // manual, *follow, error
                referrer: 'no-referrer' // no-referrer, *client,
            })
            let responseJson = await response.json();

            for (var i=0; i < responseJson.data.length; i++) {
                responseJson.data[i]["acronym"] = await getLocationAcronymn(responseJson.data[i]["locationId"]);
            }
            setAdminArr(responseJson.data)
        } catch (e) {
            console.log(e);
        }
    }

    useEffect(() => {
      getAdmins();
  }, [])

    async function updateAdmin() {
      console.log(adminArr);
      event.preventDefault()
      let updateFields = {}
      location && (updateFields["locationId"] = location);
      adminType && (updateFields["admin_type"] = adminType);
      username && (updateFields["username"] = username);
      firstName && (updateFields["first_name"] = firstName);
      lastName && (updateFields["last_name"] = lastName);

      let data = {}
      adminEmail && (data["email"] = adminEmail);
      data["updateFields"] = updateFields

      if(adminEmail == ""){
        alert("Please choose a admin to edit")
        return;
      }

      try {
          console.log(props)
          let response = await fetch(global.config.BACKEND_URL + "braintagger/ltc/admin/updateAdminUser/", {
              method: 'PUT',
              mode: 'cors', // no-cors, cors, *same-origin
              cache: 'no-cache', // *default, no-cache, reload, force-cache, only-if-cached
              credentials: 'same-origin', // include, *same-origin, omit
              headers: {
                  'Content-Type': 'application/json',
                  'Authorization': props.token,
                  // 'Content-Type': 'application/x-www-form-urlencoded',
              },
              redirect: 'follow', // manual, *follow, error
              referrer: 'no-referrer', // no-referrer, *client,
              body: JSON.stringify(data)
          })
          let responseJson = await response.json();
          if (responseJson.success) {
                alert(responseJson.message)
                getAdmins();
          } else {
                alert(responseJson.message)
          }
      } catch (e) {
        alert("User could not be edited")
      }
  }

  const getLocations = async () => {
      try {
          let res = await fetch(global.config.BACKEND_URL + "getLocations", {
              method: 'GET', // *GET, POST, PUT, DELETE, etc.
              mode: 'cors', // no-cors, cors, *same-origin
              cache: 'no-cache', // *default, no-cache, reload, force-cache, only-if-cached
              credentials: 'same-origin', // include, *same-origin, omit
              headers: {
                  'Content-Type': 'application/json',
                  'Authorization': props.token,
              },
              redirect: 'follow', // manual, *follow, error
              referrer: 'no-referrer', // no-referrer, *client,
          }).then( response => response.json());

          setLocations(res.locations)

      } catch (e) {
          console.log(e);
          alert("Unable to get locations")
      }
  }

    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = adminArr.slice(indexOfFirstItem, indexOfLastItem);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    return (
        <>
        <div className="container">
        <h3 className="p-3 text-center">External Admins</h3>
        </div>
        <table className="table table-striped table-bordered">
          <thead>
            <tr>
              <th>Username</th>
              <th>First Name</th>
              <th>Last Name</th>
              <th>Email</th>
              <th>Verified</th>
              <th>Admin Type</th>
              <th>Location(Acronym)</th>
            </tr>
          </thead>
          <tbody>
            {currentItems.map((item) => (
                  <tr key={item.id}>
                    <td>{item.username}</td>
                    <td>{item.first_name}</td>
                    <td>{item.last_name}</td>
                    <td>{item.email}</td>
                    <td>{item.verified}</td>
                    <td>{item.admin_type}</td>
                    <td>{item.acronym}</td>
                  </tr>
                ))}
          </tbody>
        </table>
        <div className="d-flex justify-content-center">
                <button
                    className="btn btn-primary m-1"
                    onClick={() => paginate(currentPage - 1)}
                    disabled={currentPage === 1}
                >
                    Previous
                </button>
                <div className="m-1">
                    Page {currentPage} of {Math.max(1, Math.ceil(adminArr.length / itemsPerPage))}
                </div>
                <button
                    className="btn btn-primary m-1"
                    onClick={() => paginate(currentPage + 1)}
                    disabled={currentPage === Math.max(1, Math.ceil(adminArr.length / itemsPerPage))}
                >
                    Next
                </button>
        </div>
                <hr />
        <h3 className="p-3 text-center">Edit Admin</h3>
        <form onSubmit={updateAdmin} className="row justify-content-md-center" style={{padding: '50px'}}>
        <div className="col-6">
            <select
                className="custom-select mb-3"
                onChange={(e) => {
                    setAdminEmail(e.target.value);
                }}
            >
                <option value="">Select an admin to edit</option>
                {adminArr && adminArr.map((admin, index) => (
                    <option key={index} value={admin.email}>{admin.email}</option>
                ))}
            </select>
            <input
                type="text"
                className="form-control mb-3"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
            />
            <input
                type="text"
                className="form-control mb-3"
                placeholder="First Name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
            />
            <input
                type="text"
                className="form-control mb-3"
                placeholder="Last Name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
            />
            <select 
                    placeholder='Admin Type'
                    id="admin_type" 
                    className="custom-select mb-3"
                    onChange={(e) => {
                        setAdminType(e.target.value);
                    }}
                >
                    <option>Choose admin type</option>
                    <option>Manager</option>
                    <option>Staff</option>
            </select>

            <select 
                    placeholder='Country'
                    id="country" 
                    className="custom-select mb-3"
                    onChange={(e) => {
                        setLocation(e.target.value);
                    }}
                    onClick={(e)=>{
                        getLocations();
                    }}
                >
                    <option>Choose location(acronym)</option>
                    {
                    locations.map((x,y) => 
                        <option key={y} value={x["location_id"]}>{x["acronym"]}</option> )
                    }
            </select>
                <input type="submit" className="btn btn-primary w-100" value="UPDATE" />
            </div>
        </form>
        </>
    )

}
