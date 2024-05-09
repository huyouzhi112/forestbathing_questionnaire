import React, { useState, useRef, useEffect} from 'react'


export default function EditInternalAdmin(props) {
    const [adminArr, setAdminArr] = useState([]);
    const [usernameDel, setUsernameDel] = useState("");
    const [usernameEdit, setUsernameEdit] = useState("");
    const [newUsername, setNewUsername] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [newEmail, setNewEmail] = useState("");
    const [newFirstName, setNewFirstName] = useState("");
    const [newLastName, setNewLastName] = useState("");
    const [newIsActive, setNewIsActive] =  useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(5);

    async function getCentivizerAdmin() {
        try {
            let response = await fetch(global.config.BACKEND_URL + `centivizerAdmin/getAllAdminUser`, {
                method: 'GET', // *GET, POST, PUT, DELETE, etc.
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
            })
            let responseJson = await response.json();
            console.log(responseJson.data)
            setAdminArr(responseJson.data)
        } catch (e) {
            console.log(e);
        }
    }

    useEffect(() => {
        getCentivizerAdmin();

    }, [])

    const editSubmit = async (event) =>{
        // event.preventDefault();
        try {
            let response = await fetch(global.config.BACKEND_URL + `centivizerAdmin/updateAdminUser`, {
                method: 'PUT', // *GET, POST, PUT, DELETE, etc.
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
                body: JSON.stringify({
                    username: usernameEdit,
                    updateFields: {
                        "new_user_name": newUsername,
                        "first_name": newFirstName,
                        "last_name": newLastName,
                        "email": newEmail,
                        "isActive": newIsActive === "true" ? true : newIsActive === "false"? false : "",
                    }
                })
            })
            let responseJson = await response.json();
            console.log(responseJson)
        } catch (e) {
            console.log(e);
        }
    }

    const deleteSubmit = async (event) =>{
        // event.preventDefault();
        try {
            let response = await fetch(global.config.BACKEND_URL + `centivizerAdmin/deleteAdminUser`, {
                method: 'DELETE', // *GET, POST, PUT, DELETE, etc.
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
                body: JSON.stringify({
                    username: usernameDel,
                })
            })
            let responseJson = await response.json();
            console.log(responseJson)
        } catch (e) {
            console.log(e);
        }
    }
    
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = adminArr.slice(indexOfFirstItem, indexOfLastItem);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    return (
        <>
        <div className="container">
        <h3 className="p-3 text-center">Centivizer Admins</h3>
        <table className="table table-striped table-bordered">
          <thead>
            <tr>
              <th>Username</th>
              <th>Email</th>
              <th>First Name</th>
              <th>Last Name</th>
              <th>Active</th>
            </tr>
          </thead>
          <tbody>
            {currentItems.map((item) => (
                  <tr key={item.username}>
                    <td>{item.username}</td>
                    <td>{item.email}</td>
                    <td>{item.first_name}</td>
                    <td>{item.last_name}</td>
                    <td>{item.isActive?.toString()}</td>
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

        <div className="container-fluid justify-content-center align-itmes-center">
        <h3 className="p-3 text-center">Edit Admin</h3>
        </div>
        <form onSubmit={editSubmit} className="row justify-content-md-center" style={{padding: '50px'}}>
        <div className="col-6">
            <select
                className="custom-select mb-3"
                onChange={(e) => {
                    setUsernameEdit(e.target.value);
                }}
            >
                <option value="">Select an admin to edit</option>
                {adminArr && adminArr.map((admin, index) => (
                    <option key={index} value={admin.username}>{admin.username}</option>
                ))}
            </select>
                <input
                    type="text"
                    className="form-control mb-3"
                    placeholder="New Username"
                    onChange={(e) => {
                        setNewUsername(e.target.value);
                    }}
                />
                {/* <input
                    type="password"
                    className="form-control mb-3"
                    placeholder="New Password"
                    onChange={(e) => {
                        setNewPassword(e.target.value);
                    }}
                /> */}
                <input
                    type="email"
                    className="form-control mb-3"
                    placeholder="New Email"
                    onChange={(e) => {
                        setNewEmail(e.target.value);
                    }}
                />
                <input
                    type="text"
                    className="form-control mb-3"
                    placeholder="New First Name"
                    onChange={(e) => {
                        setNewFirstName(e.target.value);
                    }}
                />
                <input
                    type="text"
                    className="form-control mb-3"
                    placeholder="New Last Name"
                    onChange={(e) => {
                        setNewLastName(e.target.value);
                    }}
                />
                <select
                className="custom-select mb-3"
                onChange={(e) => {
                    setNewIsActive(e.target.value);
                }}
                >
                    <option value="">Select if the admin is active</option>
                    <option value="true">true</option>
                    <option value="false">false</option>
                </select>
                <input type="submit" className="btn btn-primary w-100" value="UPDATE" />
            </div>
        </form>

        <hr />
        <h3 className="p-3 text-center">Delete Admin</h3>
        <form onSubmit={deleteSubmit} className="row justify-content-md-center">
        <div className="col-6">
            <select
                className="custom-select mb-3"
                onChange={(e) => {
                    setUsernameDel(e.target.value);
                }}
            >
                <option value="">Select an admin to delete</option>
                {adminArr && adminArr.map((admin, index) => (
                    <option key={index} value={admin.username}>{admin.username}</option>
                ))}
            </select>
            <input type="submit" className="btn btn-danger w-100 mb-5" value="DELETE" />
        </div>
        </form>
        </div>
        </>
    )

}
