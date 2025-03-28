import React, { useState, useEffect } from "react";
import { Modal, Button } from "react-bootstrap";
import SearchDropdown from "./SearchDropdown";
import MediaViewer from "./MediaViewer";
import { getS3Uri } from "./utils";

const MediaForm = ({ formData, onFormChange, dropdownData, token, onCreateRegion, onCreateTag }) => {
  const {
    name,
    type,
    s3Key,
    description,
    selectedRegion,
    selectedTags,
    selectedPoster,
  } = formData;

  const { regions, tags, posters } = dropdownData;
  const [isEditingS3Key, setIsEditingS3Key] = useState(false);
  const [debouncedS3Key, setDebouncedS3Key] = useState(s3Key);
  const [showRegionModal, setShowRegionModal] = useState(false);
  const [showTagModal, setShowTagModal] = useState(false);
  const [newRegionName, setNewRegionName] = useState("");
  const [newTag, setNewTag] = useState({ name: "", description: "" });

  // Update debouncedS3Key when s3Key changes and user stops editing
  useEffect(() => {
    if (!isEditingS3Key) {
      // const timer = setTimeout(() => {
      //   setDebouncedS3Key(s3Key);
      // }, 500);
      // return () => clearTimeout(timer);
      setDebouncedS3Key(s3Key);
    }
  }, [s3Key, isEditingS3Key]);

  const handleChange = (field, value) => {
    onFormChange({
      ...formData,
      [field]: value,
    });
  };

  const handleSelectTag = (tag) => {
    // Check if tag already exists in selectedTags
    const tagExists = selectedTags.some(existingTag => existingTag.id === tag.id);
    
    // Only add the tag if it doesn't already exist
    if (!tagExists) {
      handleChange('selectedTags', [...selectedTags, tag]);
    }
  };

  const handleRemoveTag = (tagId) => {
    handleChange('selectedTags', 
      selectedTags.filter((tag) => tag.id !== tagId)
    );
  };

  // Create Region
  const handleCreateRegion = async () => {
    if (!newRegionName || !selectedPoster) {
        alert("Region name and poster are required.");
        return;
    }

    try {
      const response = await fetch(global.config.BACKEND_URL + "toRaceWithMe/metadata/region", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: token },
          body: JSON.stringify({ name: newRegionName, poster_id: selectedPoster.id }),
      });

      if (response.ok) {
          alert("Region created successfully!");
          setShowRegionModal(false);
          setNewRegionName("");
          onCreateRegion();
      } else {
          alert("Failed to create region.");
      }
    } catch (error) {
        console.error("Error creating region:", error);
    }
  };

  // Create Tag
  const handleCreateTag = async () => {
    if (!newTag.name) {
      alert("Tag name is required.");
      return;
    }

    try {
      const response = await fetch(global.config.BACKEND_URL + "toRaceWithMe/metadata/tag", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: token },
          body: JSON.stringify(newTag),
      });

      if (response.ok) {
          alert("Tag created successfully!");
          setNewTag({ name: "", description: "" });
          setShowTagModal(false);
          onCreateTag();
      } else {
          alert("Failed to create tag.");
      }
    } catch (error) {
      console.error("Error creating tag:", error);
    }
  };

  return (
    <>
      <div className="form-group mb-3">
        <label>Media Name</label>
        <input
          type="text"
          className="form-control"
          value={name}
          onChange={(e) => handleChange('name', e.target.value)}
          required
        />
      </div>
      <div className="form-group mb-3">
        <label>Type</label>
        <select
          className="form-control"
          value={type}
          onChange={(e) => handleChange('type', e.target.value)}
          required
        >
          <option value="">Select Type</option>
          <option value="video">video</option>
          <option value="image">image</option>
          <option value="audio">audio</option>
        </select>
      </div>
      <div className="form-group mb-3">
        <label>Description</label>
        <textarea
          className="form-control"
          value={description}
          onChange={(e) => handleChange('description', e.target.value)}
        />
      </div>
      <div className="form-group mb-3">
        <label>S3 Key</label>
        <input
          type="text"
          className="form-control"
          value={s3Key}
          onChange={(e) => handleChange('s3Key', e.target.value)}
          onFocus={() => setIsEditingS3Key(true)}
          onBlur={() => setIsEditingS3Key(false)}
          title="Key without bucket name and key"
          required
        />
        {type && s3Key && (
          <small className="text-muted">
            Full path: {getS3Uri(type, s3Key)}
          </small>
        )}
      </div>
      {type !== "image" && (
        <div className="form-group mb-3">
          <label>Poster</label>
          <SearchDropdown
            placeholder="Select Poster Image"
            items={posters}
            displayField="name"
            selected={selectedPoster}
            onSelect={(poster) => handleChange('selectedPoster', poster)}
          />
        </div>
      )}
      <div className="form-group mb-3">
        <label>Region</label>
        <SearchDropdown
          placeholder="Search Region"
          items={regions}
          displayField="name"
          selected={selectedRegion}
          onSelect={(region) => handleChange('selectedRegion', region)}
        />
        <Button 
          variant="outline-secondary"
          onClick={() => setShowRegionModal(true)}
          className="d-flex align-items-center"
        >
          <i className="bi bi-plus-lg me-1"></i>
          Add Region
        </Button>
      </div>
      <div className="form-group mb-3">
        <label>Tags</label>
        <SearchDropdown
          placeholder="Search Tag"
          items={tags}
          displayField="slug"
          selected={selectedTags}
          onSelect={handleSelectTag}
        />
        <div className="mt-2">
          {selectedTags.map((tag) => (
            <span key={tag.id} className="badge">
              {tag.slug}
              <button
                type="button"
                className="close-btn"
                onClick={() => handleRemoveTag(tag.id)}
                aria-label="Remove tag"
              >
                ×
              </button>
            </span>
          ))}
        </div>
        <Button
          variant="outline-secondary"
          onClick={() => setShowTagModal(true)}
          className="d-flex align-items-center"
        >
          <i className="bi bi-plus-lg me-1"></i>
          Add Tag  
        </Button>
      </div>
      <div className="form-group mb-3">
        <h5>Preview</h5>
        {debouncedS3Key && !isEditingS3Key && type && (
          <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "100px" }}>
            <MediaViewer 
              s3Key={debouncedS3Key}
              type={type}
              className="mb-3"
              token={token}
            />
          </div>
        )}
    </div>
    
    {/* Region Modal */}
    <Modal show={showRegionModal} onHide={() => setShowRegionModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Create Region</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <input 
            type="text" 
            className="form-control mb-2" 
            placeholder="Region Name" 
            value={newRegionName} 
            onChange={(e) => setNewRegionName(e.target.value)} 
          />
          <SearchDropdown
            placeholder="Search Poster"
            items={posters}
            displayField="name"
            selected={formData.selectedPoster}
            onSelect={(poster) => handleChange('selectedPoster', poster)}
          />
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowRegionModal(false)}>Close</Button>
          <Button variant="primary" onClick={() => {handleCreateRegion()}}>Create Region</Button>
        </Modal.Footer>
      </Modal>

      {/* Tag Modal */}
      <Modal show={showTagModal} onHide={() => setShowTagModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Create Tag</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <input 
            type="text" 
            className="form-control mb-2" 
            placeholder="Tag Name" 
            value={newTag.name} 
            onChange={(e) => setNewTag({ ...newTag, name: e.target.value })} 
          />
          <textarea 
            className="form-control mb-2" 
            placeholder="Description" 
            value={newTag.description} 
            onChange={(e) => setNewTag({ ...newTag, description: e.target.value })} 
          />
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowTagModal(false)}>Close</Button>
          <Button variant="primary" onClick={() => {handleCreateTag()}}>Create Tag</Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default MediaForm;
