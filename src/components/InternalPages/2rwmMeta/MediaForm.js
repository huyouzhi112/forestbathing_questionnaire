import React, { useState, useEffect } from "react";
import { Modal, Button } from "react-bootstrap";
import SearchDropdown from "./SearchDropdown";
import MediaViewer from "./MediaViewer";

const MediaForm = ({ formData, onFormChange, dropdownData, token, onCreateRegion, onCreateTag }) => {
  const {
    name,
    type,
    s3Uri,
    description,
    selectedRegion,
    selectedTags,
    selectedPoster,
  } = formData;

  const { regions, tags, posters } = dropdownData;
  const [s3UriError, setS3UriError] = useState('');
  const [isEditingUri, setIsEditingUri] = useState(false);
  const [debouncedUri, setDebouncedUri] = useState(s3Uri);
  const [showRegionModal, setShowRegionModal] = useState(false);
  const [showTagModal, setShowTagModal] = useState(false);
  const [newRegionName, setNewRegionName] = useState("");
  const [newTag, setNewTag] = useState({ name: "", description: "" });

  // Update debouncedUri when s3Uri changes and user stops editing
  useEffect(() => {
    if (!isEditingUri && !s3UriError && s3Uri) {
      const timer = setTimeout(() => {
        setDebouncedUri(s3Uri);
      }, 500); // 500ms debounce delay
      return () => clearTimeout(timer);
    }
  }, [s3Uri, isEditingUri, s3UriError]);

  const handleChange = (field, value) => {
    onFormChange({
      ...formData,
      [field]: value,
    });
  };

  const handleS3UriChange = (e) => {
    const value = e.target.value;
    handleChange('s3Uri', value);
    
    // Validate S3 URI format
    if (!value.match(/^s3:\/\/[^/]+\/.+/)) {
      setS3UriError('Invalid S3 URI format. Must start with s3:// followed by bucket name and path');
    } else {
      setS3UriError('');
    }
  };

  const handleS3UriFocus = () => {
    setIsEditingUri(true);
  };

  const handleS3UriBlur = () => {
    setIsEditingUri(false);
  };

  const handleSelectTag = (tag) => {
    handleChange('selectedTags', [...selectedTags, tag]);
  };

  const handleRemoveTag = (tagId) => {
    handleChange('selectedTags', 
      selectedTags.filter((tag) => tag.id !== tagId)
    );
  };

  // Create Region
  const handleCreateRegion = async () => {
    console.log(selectedPoster);
    if (!newRegionName || !selectedPoster) {
        alert("Region name and poster are required.");
        return;
    }

    try {
      const response = await fetch(global.config.BACKEND_URL + "toRaceWithMe/metadata/region", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: token },
          body: JSON.stringify({ slug_name: newRegionName, poster_id: selectedPoster.id }),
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
        <label>S3 URI</label>
        <input
          type="text"
          className="form-control"
          value={s3Uri}
          onChange={handleS3UriChange}
          onFocus={handleS3UriFocus}
          onBlur={handleS3UriBlur}
          placeholder="s3://bucket-name/path/to/file"
          title="Must start with s3:// followed by bucket name and key"
          required
        />
        {s3UriError && (
          <div className="text-danger mt-1 small">
            {s3UriError}
          </div>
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
          displayField="slugName"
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
          displayField="slugName"
          selected={selectedTags}
          onSelect={handleSelectTag}
        />
        <div className="mt-2">
          {selectedTags.map((tag) => (
            <span key={tag.id} className="badge">
              {tag.slugName}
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
        {debouncedUri && !s3UriError && !isEditingUri && (
          <MediaViewer 
            s3Uri={debouncedUri}
            type={type}
            className="mb-3"
            token={token}
          />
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