import React, { useState, useEffect } from 'react';
import { Button, Card, Alert, ProgressBar, Modal } from 'react-bootstrap';
import { getS3Uri } from './utils';

export default function UploadMedia(props) {
  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [mimeType, setMimeType] = useState(null);  // Full MIME type (e.g., "video/mp4")
  const [fileType, setFileType] = useState(null);  // Normalized type (e.g., "video")
  const [previewUrl, setPreviewUrl] = useState(null);
  const [customKey, setCustomKey] = useState('');  // New state for custom key
  const [uploadedUri, setUploadedUri] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);  // New state for modal

  // Define accepted file types
  const acceptedFileTypes = {
    'image/*': ['jpg', 'jpeg', 'png', 'gif', 'webp'],
    'video/*': ['mp4', 'webm', 'mov'],
    'audio/*': ['mp3', 'wav', 'ogg']
  };

  // Helper function to get MIME type from file extension
  const getMimeType = (filename) => {
    const extension = filename.split('.').pop().toLowerCase();
    for (const [type, extensions] of Object.entries(acceptedFileTypes)) {
      if (extensions.includes(extension)) {
        return type.replace('/*', '/' + extension);
      }
    }
    return null;
  };

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }

    if (selectedFile) {
      const fullMimeType = getMimeType(selectedFile.name);

      if (!fullMimeType) {
        setError('Unsupported file type. Please select an image, video, or audio file.');
        return;
      }

      // Extract base type (video, image, audio)
      const baseType = fullMimeType.split('/')[0];

      // Set both MIME type and normalized type
      setMimeType(fullMimeType);
      setFileType(baseType);

      // Set default key based on normalized type and name
      setCustomKey(`${selectedFile.name}`);

      setFile(selectedFile);
      setError(null);
      setSuccess(false);
      setProgress(0);
      setPreviewUrl(URL.createObjectURL(selectedFile));
    }
  };

  const put = async (url, data) => {
    try {
      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Length': data.byteLength,
          'If-None-Match': '*',
          // 'Content-Type': 'application/octet-stream'
        },
        body: data
      });

      if (response.status === 412) {
        throw new Error('File already exists!');
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.text();
    } catch (error) {
      throw error;
    }
  };

  const uploadFile = async () => {
    if (!file) {
      setError('Please select a file');
      return;
    }

    try {
      // Get signed URL
      const response = await fetch(global.config.BACKEND_URL + 'toRaceWithMe/metadata/media/signedUrl', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: props.token,
        },
        body: JSON.stringify({
          s3Key: uploadedUri,
          opType: "put",
          fileType: fileType
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get signed URL');
      }

      const { signedUrl } = await response.json();

      // Create FormData and include the signed URL
      const formData = new FormData();
      formData.append('file', file);
      formData.append('uploadUrl', signedUrl);

      // Start the POST request. The backend will stream SSE messages.
      const uploadResponse = await fetch(
        `${global.config.BACKEND_URL}toRaceWithMe/metadata/media/signedUrl/upload`,
        {
          method: 'POST',
          headers: {
            'Authorization': props.token,
          },
          body: formData,
        }
      );

      // Read and parse the SSE stream.
      const reader = uploadResponse.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        // Append decoded text to buffer.
        buffer += decoder.decode(value, { stream: true });
        // SSE events are separated by a double newline.
        const events = buffer.split('\n\n');
        // Keep any incomplete event in the buffer.
        buffer = events.pop();

        for (const event of events) {
          if (event.startsWith('data:')) {
            const jsonStr = event.replace(/^data:\s*/, '');
            try {
              const eventData = JSON.parse(jsonStr);
              // Update progress if available.
              if (eventData.progress !== undefined) {
                setProgress(eventData.progress);
              }
              // If a final message is sent (success or error), handle it.
              if (eventData.message) {
                if (eventData.error) {
                  setError(eventData.message);
                  setSuccess(false);
                  setProgress(0);
                } else {
                  setError(null);
                  setSuccess(true);
                  setProgress(100);
                }
              }
            } catch (e) {
              console.error('Error parsing SSE event data:', e);
            }
          }
        }
      }
    } catch (err) {
      setError(err.message);
      setProgress(0);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setUploadedUri(`${getS3Uri(fileType, customKey)}`);
    setShowConfirm(true);
  };

  const handleConfirmedUpload = () => {
    setShowConfirm(false);
    uploadFile();
  };

  const acceptString = Object.keys(acceptedFileTypes).join(',');

  const renderPreview = () => {
    if (!previewUrl) return null;

    const previewStyle = {
      maxWidth: '100%',
      maxHeight: '300px',
      objectFit: 'contain'
    };

    if (fileType === 'image') {
      return <img src={previewUrl} alt="Preview" style={previewStyle} />;
    } else if (fileType === 'video') {
      return <video src={previewUrl} controls style={previewStyle} />;
    } else if (fileType === 'audio') {
      return <audio src={previewUrl} controls className="w-100" />;
    }
  };

  // Helper function for formatting file size
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Confirmation dialog component
  const ConfirmUploadModal = ({ show, onHide, onConfirm, fileDetails }) => (
    <Modal show={show} onHide={onHide}>
      <Modal.Header closeButton>
        <Modal.Title>Confirm Upload</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <p>Please confirm the upload details:</p>
        <p><strong>Key Path:</strong> {fileDetails.fullPath}</p>
        <p><strong>File Size:</strong> {fileDetails.size}</p>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>Cancel</Button>
        <Button variant="primary" onClick={onConfirm}>Upload</Button>
      </Modal.Footer>
    </Modal>
  );

  return (
    <div className="container mt-4">
      <h3 className="text-center mt-5">Upload Media</h3>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <input
            type="file"
            className="form-control"
            onChange={handleFileSelect}
            accept={acceptString}
          />
        </div>

        {file && (
          <div className="mb-3">
            <label className="form-label">File Key</label>
            <input
              type="text"
              className="form-control"
              value={customKey}
              onChange={(e) => setCustomKey(e.target.value)}
              placeholder="Enter file key"
            />
            <small className="text-muted">
              This will be the key used to store the file
            </small>
          </div>
        )}

        {mimeType && (
          <div className="mb-3">
            <span className="text-muted">File type: {mimeType}</span>
          </div>
        )}

        {progress > 0 && (
          <ProgressBar
            now={progress}
            label={`${progress}%`}
            className="mb-3"
          />
        )}

        {error && <Alert variant="danger">{error}</Alert>}
        {success && (
          <Alert variant="success">
            Upload successful!
            {uploadedUri && (
              <div className="mt-2">
                <small>Full URI: {uploadedUri}</small>
              </div>
            )}
          </Alert>
        )}

        <Button
          type="submit"
          variant="primary"
          disabled={!file || progress > 0}
        >
          Upload
        </Button>
      </form>

      {previewUrl && (
        <Card className="mt-4">
          <Card.Header>Preview</Card.Header>
          <Card.Body className="text-center">
            {renderPreview()}
          </Card.Body>
        </Card>
      )}

      <ConfirmUploadModal
        show={showConfirm}
        onHide={() => setShowConfirm(false)}
        onConfirm={handleConfirmedUpload}
        fileDetails={{
          fullPath: uploadedUri,
          size: file ? formatFileSize(file.size) : '0 Bytes'
        }}
      />
    </div>
  );
}