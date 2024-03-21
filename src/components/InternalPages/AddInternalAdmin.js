import React, { useState, useRef} from 'react'


export default function AddInternalAdmin(props) {
    const [newUsername, setNewUsername] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [newEmail, setNewEmail] = useState("");
    const [signupType, setSignupType] = useState("centivizerAdmin");
    const [newIsActive, setNewIsActive] =  useState("false");

    const signup = async function (username, password, email, isActive, path) {
        let response = await fetch(global.config.BACKEND_URL + `${path}/signup`, {
            method: 'POST', // *GET, POST, PUT, DELETE, etc.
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
                username: username,
                password: password,
                email: email,
                isActive: isActive === "true"? true : false,
            })
        })
        const theresponse = await response.json()
        console.log(theresponse);
        if (theresponse.success) {
            alert("Signup succeeded")
        } else {
            alert("Signup failed")
        }
    }

    const signupSubmit = async (event) =>{
        event.preventDefault();
        try {
            await signup(newUsername, newPassword, newEmail, newIsActive, signupType)
        } catch (e) {
            console.log(e);
            alert("Unable to Signup")
        }
    }

    return (
        <>
        <div className="container-fluid justify-content-center align-itmes-center">
        <h3 className="text-center mt-5 mb-4">Add Internal Admin</h3>
        </div>
        <form onSubmit={signupSubmit} className="row justify-content-md-center" style={{padding: '0 50px'}}>
            <div className="col-6">
                <input
                    type="text"
                    className="form-control mb-3"
                    placeholder="New Username"
                    onChange={(e) => {
                        setNewUsername(e.target.value);
                    }}
                />
                <input
                    type="password"
                    className="form-control mb-3"
                    placeholder="New Password"
                    onChange={(e) => {
                        setNewPassword(e.target.value);
                    }}
                />
                <input
                    type="email"
                    className="form-control mb-3"
                    placeholder="New Email"
                    onChange={(e) => {
                        setNewEmail(e.target.value);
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
                <select 
                    id="signupType" 
                    className="custom-select mb-3"
                    onChange={(e) => {
                        setSignupType(e.target.value);
                    }}
                >
                    <option value="centivizerAdmin">Centivizer Admin</option>
                </select>
                <input type="submit" className="btn btn-success w-100" value="SIGN UP" />
          </div>
        </form>
        </>
    )

}