import React, { useState, useEffect } from 'react';

export default function EditReportTask(props) {
    const [tasks, setTasks] = useState([]);
    const [selectedTask, setSelectedTask] = useState(null);
    const [paginatedTasks, setPaginatedTasks] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(5);
    const [units, setUnits] = useState([]); // add state for all available units

    const fetchTasks = async () => {
        try {
            const response = await fetch(global.config.BACKEND_URL + "/task", {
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
            });
            const data = await response.json();
            setTasks(data.tasks);
        } catch (error) {
            console.error('Failed to fetch tasks:', error);
        }
    };
    const fetchUnits = async () => {
        try {
            const response = await fetch(global.config.BACKEND_URL + "/units", {
                method: 'GET',
                mode: 'cors',
                cache: 'no-cache',
                credentials: 'same-origin',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': props.token,
                },
                redirect: 'follow',
                referrer: 'no-referrer',
            });
            const data = await response.json();
            setUnits(data.units);
        } catch (error) {
            console.error('Failed to fetch units:', error);
        }
    }; // add fetching all available units
    
    useEffect(() => {
        fetchTasks();
        fetchUnits(); // add fetching all available units
    }, []);

    useEffect(() => {
        const indexOfLastItem = currentPage * itemsPerPage;
        const indexOfFirstItem = indexOfLastItem - itemsPerPage;
        setPaginatedTasks(tasks.slice(indexOfFirstItem, indexOfLastItem));
    }, [currentPage, tasks]);

    const renderDeviceIds = (devices) => {
        return devices.map(device => <div key={device.unit_id}>{device.unit_id}</div>);
    };

    const renderEmailAddresses = (mails) => {
        return mails.map(mail => <div key={mail.record_id}>{mail.email}</div>);
    };

    const handleClickTask = (task) => {
        let newTask = JSON.parse(JSON.stringify(task));
        newTask.units = newTask.devices.map(device => device.unit_id);
        delete newTask.devices;
        setSelectedTask(newTask)
    };

    const handleSelectedTaskIdType = (value) => {
        const newTask = { ...selectedTask };
        newTask['id_type'] = value;
        setSelectedTask(newTask);
    };

    const handleSelectedTaskUnit = (action, unitId) => {
        const newTask = { ...selectedTask };
        if (action == "add" && unitId && !selectedTask.units.includes(unitId)) {
            newTask.units.push(unitId);
        }
        else if (action == "remove" && unitId) {
            newTask.units = newTask.units.filter(unit => unit !== unitId);
        }
        setSelectedTask(newTask);
    };

    const handleSelectedTaskEmail = (index, action, field, value) => {
        const newTask = { ...selectedTask };
        if (action == "add") {
            newTask.mails.push({ email: '', email_owner: '', organization: '', type: '', status: null, record_id: null});
        }
        else if (action == "remove") {
            newTask.mails = newTask.mails.filter((mail, i) => i !== index);
        } else {
            newTask.mails[index][field] = value;
        }
        setSelectedTask(newTask);
    };

    const handleDeleteTask = async (taskId) => {
        try {
            const response = await fetch(`${global.config.BACKEND_URL}/task`, {
                method: 'DELETE', // *GET, POST, PUT, DELETE, etc.
                    mode: 'cors', // no-cors, cors, *same-origin
                    cache: 'no-cache', // *default, no-cache, reload, force-cache, only-if-cached
                    credentials: 'same-origin', // include, *same-origin, omit
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': props.token,
                    },
                    redirect: 'follow', // manual, *follow, error
                    referrer: 'no-referrer', // no-referrer, *client,
                    body: JSON.stringify({ task_id: taskId})
            });
            if (response.ok) {
                setTasks(tasks.filter(task => task.task_id !== taskId));
                if (selectedTask && selectedTask.task_id === taskId) {
                    setSelectedTask(null); // Deselect task if it's being deleted
                }
                alert('Task deleted successfully');
            }
        } catch (error) {
            alert('Failed to delete the task.', error);
        }
    };

    const isValidEmail = (email) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        const emailsValid = selectedTask.mails.map(email => isValidEmail(email.email));
        if (!emailsValid.every(Boolean)) {
            let invalidEmails = selectedTask.mails.filter((email, index) => !emailsValid[index]);
            alert('Please enter valid email addresses: ' + invalidEmails.map(email => email.email).join(', '));
            return;
        }
        if (!selectedTask.id_type) {
            alert('Please enter an ID type');
            return;
        }
        if (selectedTask.units.length === 0) {
            alert('Please select at least one unit');
            return;
        }
        if (selectedTask.mails.length === 0) {
            alert('Please enter at least one email');
            return;
        }
        if (selectedTask.mails.some(email => email.status === null)) {
            alert('Please select status for all emails');
            return;
        }

        try {
            let response = await fetch(global.config.BACKEND_URL + "/task", {
                method: "PUT",
                mode: 'cors', // no-cors, cors, *same-origin
                cache: 'no-cache', // *default, no-cache, reload, force-cache, only-if-cached
                credentials: 'same-origin', // include, *same-origin, omit
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': props.token,
                    // 'Content-Type': 'application/x-www-form-urlencoded',
                },
                redirect: 'follow', // manual, *follow, error
                referrer: 'no-referrer',
                body: JSON.stringify({
                    "task_id": selectedTask.task_id,
                    "id_type": selectedTask.id_type,
                    "unit_ids": selectedTask.units,
                    "emails": selectedTask.mails
                })
            });
            if (response.ok) {
                alert('Task updated successfully');
                fetchTasks();
                setSelectedTask(null); // Deselect task if it's being deleted
            } else {
                alert('Failed to delete the task.');
            }
        } catch (error) {
            console.error('Failed to create task:', error);
        }
    };
    

    return (
        <>
            <div className="container">
                <h3 className="text-center mt-5">Edit Report Tasks</h3>
                <table className="table table-hover table-bordered">
                    <thead>
                        <tr>
                            <th>Task ID</th>
                            <th>Devices</th>
                            <th>Emails</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedTasks.map(task => (
                            <tr key={task.task_id}
                                onClick={() => handleClickTask(task)}
                                style={selectedTask && task.task_id === selectedTask.task_id ? { backgroundColor: '#f0f0f0' } : {}}
                            >
                                <td>{task.task_id}</td>
                                <td>{renderDeviceIds(task.devices)}</td>
                                <td>{renderEmailAddresses(task.mails)}</td>
                                <td>
                                    <button 
                                        type="button"
                                        className="btn btn-danger"
                                        onClick={(e) => {
                                            e.stopPropagation(); // Stop the click from selecting the row
                                            handleDeleteTask(task.task_id);
                                        }}
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <div className="d-flex justify-content-center">
                    <button
                        className="btn btn-primary m-1"
                        onClick={() => setCurrentPage(currentPage - 1)}
                        disabled={currentPage === 1}
                    >
                        Previous
                    </button>
                    <div className="m-1">
                        Page {currentPage} of {Math.max(1, Math.ceil(tasks.length / itemsPerPage))}
                    </div>
                    <button
                        className="btn btn-primary m-1"
                        onClick={() => setCurrentPage(currentPage + 1)}
                        disabled={currentPage === Math.max(1, Math.ceil(tasks.length / itemsPerPage))}
                    >
                        Next
                    </button>
                </div>
                <hr />
            
                {selectedTask && (
                    <form onSubmit={handleSubmit} className="row justify-content-md-center">
                    <div className="justify-content-md-center" style={{ padding: '20px' }}>
                        <h3 className="p-3 text-center">Edit Task {selectedTask.task_id}</h3>
                        <div>
                            <p>Detailed type:</p>
                            <input
                                type="text"
                                className="form-control mb-3"
                                placeholder={selectedTask.id_type}
                                value={selectedTask.id_type}
                                onChange={(e) => handleSelectedTaskIdType(e.target.value)}>
                            </input>
                        </div>
                        <div>
                            <p>Select Unit IDs:</p>
                            <select 
                                className="form-control mb-3"
                                onChange={(e) => handleSelectedTaskUnit("add", e.target.value)}
                            >
                                <option value="">Unit ID</option>
                                {/* {selectedTask.units.map(unit => (
                                    <option key={unit} value={unit}>{unit}</option>
                                ))} */}
                                {units.map(unit => (   // removed "selectedTask" bc it only shows units selected
                                    <option key={unit.unit_id} value={unit.unit_id}>{unit.unit_id}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <p>Selected Units:</p>
                            {selectedTask.units.map(unit => (
                                <span key={unit} style={{ margin: '0 10px' }}>
                                    {unit}
                                    <button
                                        type="button"
                                        className='btn btn-danger btn-sm mb-2 ml-1'
                                        onClick={() => handleSelectedTaskUnit("remove", unit)}
                                        style={{ borderRadius: '50%', width: '20px', height: '20px', textAlign: 'center', padding: '0', lineHeight: '20px' }}
                                    >
                                        &times;
                                    </button>
                                </span>
                            ))}
                        </div>
                        {selectedTask.mails.map((email, index) => (
                            <div key={index} className="form-group">
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <p style={{ marginBottom: 0, marginRight: '10px' }}>Receiver Email {index}</p>
                                    <button
                                        type="button"
                                        className="btn btn-danger btn-sm mb-1"
                                        onClick={() => handleSelectedTaskEmail(index, "remove", null, null)}
                                    >
                                        Delete Email
                                    </button>
                                </div>
                                <input
                                    type="email"
                                    className="form-control mb-3"
                                    value={email.email}
                                    onChange={(e) => handleSelectedTaskEmail(index, null, 'email', e.target.value)}
                                    placeholder="Email address (Required)"
                                />
                                <input
                                    className="form-control mb-3"
                                    value={email.email_owner}
                                    onChange={(e) => handleSelectedTaskEmail(index, null, 'email_owner', e.target.value)}
                                    placeholder="Email owner"
                                />
                                <input
                                    className="form-control mb-3"
                                    value={email.organization}
                                    onChange={(e) => handleSelectedTaskEmail(index, null, 'organization', e.target.value)}
                                    placeholder="Organization (Required)"
                                />
                                <input
                                    className="form-control mb-3"
                                    value={email.type}
                                    onChange={(e) => handleSelectedTaskEmail(index, null, 'type', e.target.value)}
                                    placeholder="Type"
                                />
                                <select 
                                    className="form-control mb-3"
                                    onChange={(e) => handleSelectedTaskEmail(index, null, 'status', +e.target.value)}
                                    placeholder="Status"
                                    value={email.status}
                                >
                                    <option value="">Please select</option>
                                    <option value="1">Valid</option>
                                    <option value="0">Invalid</option>
                                </select>
                                
                            </div>
                        ))}
                        <button
                            type="button"
                            onClick={() => handleSelectedTaskEmail(null, "add", null, null)}
                            className="btn btn-primary w-100 mb-5"
                        >
                            Add More Emails
                        </button>
                        <input type="submit" className="btn btn-success w-100" value="Add Daily Report Task" />

                    </div>
                    </form>
                )}
            </div>
        </>
    );
}
