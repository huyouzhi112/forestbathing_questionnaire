import React, { useState, useEffect } from "react";
import { Modal, Button, Form } from "react-bootstrap";
import MediaForm from "./MediaForm";
import { saveAs } from "file-saver";
import { fetchRegions, fetchTags, fetchMediaByType, removePrefixFromS3Uri } from "./utils";

export default function AddMedia(props) {
  const [jsonFile, setJsonFile] = useState(null);
  const [mediaList, setMediaList] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [rowStatus, setRowStatus] = useState({});  // {index: {status, message}}
  const [regions, setRegions] = useState([]);
  const [tags, setTags] = useState([]);
  const [posters, setPosters] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [regionsData, tagsData, postersData] = await Promise.all([
          fetchRegions(props.token),
          fetchTags(props.token),
          fetchMediaByType("image", props.token)
        ]);

        setRegions(regionsData);
        setTags(tagsData);
        setPosters(postersData);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
  }, [props.token]);

  const handleJsonFileChange = (e) => {
    setJsonFile(e.target.files[0]);
  };

  const handleJsonUpload = () => {
    if (!jsonFile) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target.result;
        const parsedData = JSON.parse(content);

        // Normalize the data
        // Assume the JSON structure is [{name, type, description, s3Key, regionName, tagNames, posterName}]
        const normalizedData = parsedData.map(item => ({
          name: item.name || '',
          type: item.type || 'image',
          description: item.description || '',
          s3Key: item.s3Key || '',
          region: regions.find(region => region.name === item.regionName) || null,
          tags: tags.filter(tag => item.tagNames?.includes(tag.slug)),
          poster: posters.find(poster => poster.name === item.posterName) || null,
        }));

        setMediaList(prevList => [...prevList, ...normalizedData]);
        setJsonFile(null); // Reset file input
      } catch (error) {
        console.error('Error parsing JSON:', error);
        alert('Error parsing JSON file. Please check the file format.');
      }
    };
    reader.readAsText(jsonFile);
  };

  const handleAddNewMedia = () => {
    setEditItem({
      formData: {
        name: "",
        type: "image",
        description: "",
        s3Key: "",
        selectedRegion: null,
        selectedTags: [],
        selectedPoster: null
      },
      index: mediaList.length
    });
    setShowAddModal(true);
  };

  const handleSaveMedia = () => {
    if (!editItem) return;

    const { formData, index } = editItem;
    const newMediaList = [...mediaList];
    const newMedia = {
      name: formData.name,
      type: formData.type,
      description: formData.description,
      s3Key: formData.s3Key,
      region: formData.selectedRegion,
      tags: formData.selectedTags,
      poster: formData.selectedPoster
    };

    if (index === mediaList.length) {
      newMediaList.push(newMedia);
    } else {
      newMediaList[index] = newMedia;
    }

    setMediaList(newMediaList);
    setShowAddModal(false);
    setEditItem(null);
  };

  const handleEditItem = (index) => {
    const item = mediaList[index];
    const formData = {
      name: item.name,
      type: item.type,
      s3Key: item.s3Key,
      description: item.description,
      selectedRegion: item.region,
      selectedTags: item.tags,
      selectedPoster: item.poster
    };
    setEditItem({ formData, index });
    setShowAddModal(true);
  };

  const handleRemoveItem = (index) => {
    setMediaList(mediaList.filter((_, i) => i !== index));
    const newStatus = { ...rowStatus };
    delete newStatus[index];
    setRowStatus(newStatus);
  };

  const handleFormChange = (newFormData) => {
    setEditItem(prev => ({
      ...prev,
      formData: newFormData
    }));
  };

  const handleBatchUpload = async () => {
    const newStatus = { ...rowStatus };

    const itemsToProcess = mediaList.filter((_, index) =>
      !newStatus[index] || newStatus[index].status !== 'success'
    );

    for (let i = 0; i < itemsToProcess.length; i++) {
      const item = itemsToProcess[i];
      const index = mediaList.indexOf(item);

      try {
        const uploadItem = {
          name: item.name,
          type: item.type,
          description: item.description,
          s3Key: removePrefixFromS3Uri(item.type, item.s3Key),
          regionId: item.region?.id,
          posterId: item.poster?.id,
          tagIds: item.tags.map(tag => tag.id),
        }
        // delte tags from the uploadItem
        delete uploadItem.tags;
        const response = await fetch(global.config.BACKEND_URL + "toRaceWithMe/metadata/media", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: props.token },
          body: JSON.stringify(uploadItem),
        });

        if (response.ok) {
          newStatus[index] = {
            status: 'success',
            message: 'Upload successful',
            originalItem: JSON.stringify(item)
          };
        } else {
          const errorData = await response.json();
          newStatus[index] = {
            status: 'error',
            message: errorData.error || 'Upload failed',
            originalItem: JSON.stringify(item)
          };
        }
        fetchMediaByType("image", props.token).then(setPosters);
      } catch (error) {
        newStatus[index] = {
          status: 'error',
          message: error.message,
          originalItem: JSON.stringify(item)
        };
      }
    }
    setRowStatus(newStatus);
  };

  const handleClearSuccessful = () => {
    const newMediaList = mediaList.filter((_, index) =>
      !rowStatus[index] || rowStatus[index].status !== 'success'
    );

    // Reindex the statuses
    const newStatus = {};
    newMediaList.forEach((item, newIndex) => {
      const oldIndex = mediaList.indexOf(item);
      if (rowStatus[oldIndex]) {
        newStatus[newIndex] = rowStatus[oldIndex];
      }
    });

    setMediaList(newMediaList);
    setRowStatus(newStatus);
  };

  const handleSaveLogs = () => {
    const failLogs = Object.entries(rowStatus)
      .filter(([_, status]) => status.status === 'error')
      .map(([index, status]) => ({
        item: JSON.parse(status.originalItem),
        error: status.message
      }));
    const blob = new Blob([JSON.stringify(failLogs, null, 2)], { type: "application/json" });
    saveAs(blob, "failed_uploads.json");
  };

  return (
    <div className="container">
      <h3 className="text-center mt-5">Add Media</h3>
      <div className="mb-3">
        <Button onClick={handleAddNewMedia} className="me-2">
          Add New Media
        </Button>
        <Button
          variant="success"
          onClick={handleBatchUpload}
          disabled={!mediaList.length}
          className="me-2"
        >
          Upload All Media
        </Button>
        <Button
          variant="warning"
          onClick={handleClearSuccessful}
          disabled={!Object.values(rowStatus).some(s => s.status === 'success')}
          className="me-2"
        >
          Clear Successful
        </Button>
        <Button
          variant="danger"
          onClick={handleSaveLogs}
          disabled={!Object.values(rowStatus).some(s => s.status === 'error')}
        >
          Download Failed Logs
        </Button>

        {/* JSON upload section */}
        <div className="mt-3 mb-3 p-3 border rounded">
          <h5>Upload from JSON</h5>
          <div className="d-flex justify-content-between align-items-center">
            <Form.Control
              type="file"
              onChange={handleJsonFileChange}
              accept=".json"
              className="w-auto"
            />
            <Button
              variant="primary"
              onClick={handleJsonUpload}
              disabled={!jsonFile}
            >
              Click to load
            </Button>
          </div>
        </div>
      </div>

      {mediaList.length > 0 && (
        <div className="data-preview mt-4">
          <h4>Media List</h4>
          <div className="table-responsive">
            <table className="table table-bordered table-striped">
              <thead>
                <tr>
                  <th style={{ width: '50px' }} className="text-center">No.</th>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Description</th>
                  <th>S3 Key</th>
                  <th>Region</th>
                  <th>Tags</th>
                  <th>Poster</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {mediaList.map((item, index) => {
                  const status = rowStatus[index];
                  const isSuccess = status?.status === 'success';

                  return (
                    <tr key={index} className={isSuccess ? 'table-success' : ''}>
                      <td className="text-center">{index + 1}</td>
                      <td>{item.name}</td>
                      <td>{item.type}</td>
                      <td>{item.description}</td>
                      <td>{item.s3Key}</td>
                      <td>{item.region?.name}</td>
                      <td>
                        {item.tags?.map(tag => (
                          <span key={tag.id} className="badge bg-secondary me-1">
                            {tag.slug}
                          </span>
                        ))}
                      </td>
                      <td>{item.poster?.name}</td>
                      <td className={`${status?.status === 'error' ? 'text-danger' : 'text-success'}`}>
                        {status?.message || ''}
                      </td>
                      <td>
                        <Button
                          variant="primary"
                          size="sm"
                          className="me-2"
                          onClick={() => handleEditItem(index)}
                          disabled={isSuccess}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleRemoveItem(index)}
                          disabled={isSuccess}
                        >
                          Remove
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Media Modal */}
      <Modal show={showAddModal} onHide={() => setShowAddModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>{editItem?.index === mediaList.length ? 'Add New Media' : 'Edit Media'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {editItem && (
            <MediaForm
              formData={editItem.formData}
              onFormChange={handleFormChange}
              dropdownData={{ regions, tags, posters }}
              token={props.token}
              onCreateRegion={() => {
                fetchRegions(props.token).then(setRegions);
              }}
              onCreateTag={() => fetchTags(props.token).then(setTags)}
            />
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAddModal(false)}>
            Close
          </Button>
          <Button variant="primary" onClick={handleSaveMedia}>
            Save
          </Button>
        </Modal.Footer>
      </Modal>


    </div>
  );
}
