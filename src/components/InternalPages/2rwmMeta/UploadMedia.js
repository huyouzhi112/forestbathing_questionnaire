import React, { useState, useEffect } from 'react';
import { Button, Card, Alert, ProgressBar } from 'react-bootstrap';

export default function UploadMedia(props) {
  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [fileType, setFileType] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [customKey, setCustomKey] = useState('');  // New state for custom key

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
      const mimeType = getMimeType(selectedFile.name);
      
      if (!mimeType) {
        setError('Unsupported file type. Please select an image, video, or audio file.');
        return;
      }

      // Set default key based on file type and name
      const fileType = mimeType.split('/')[0];
      setCustomKey(`${fileType}/${selectedFile.name}`);

      setFile(selectedFile);
      setFileType(mimeType);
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

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.text();
    } catch (error) {
      console.error('PUT request failed:', error);
      throw new Error(`Upload failed: ${error.message}`);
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
          s3Key: customKey,
          opType: "put"
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get signed URL');
      }

      const { signedUrl } = await response.json();

      // Read file as ArrayBuffer
      const fileData = await file.arrayBuffer();

      try {
        setProgress(10); // Starting upload
        await put(signedUrl, fileData);
        setSuccess(true);
        setProgress(100);
      } catch (uploadError) {
        console.error('Error uploading to S3:', uploadError);
        throw new Error('Failed to upload file to S3');
      }

    } catch (err) {
      console.error('Error uploading file:', err);
      setError('Failed to upload file');
      setProgress(0);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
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

    if (fileType?.startsWith('image/')) {
      return <img src={previewUrl} alt="Preview" style={previewStyle} />;
    } else if (fileType?.startsWith('video/')) {
      return <video src={previewUrl} controls style={previewStyle} />;
    } else if (fileType?.startsWith('audio/')) {
      return <audio src={previewUrl} controls className="w-100" />;
    }
  };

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

        {fileType && (
          <div className="mb-3">
            <text className="text-muted">File type: {fileType}</text>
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
        {success && <Alert variant="success">Upload successful!</Alert>}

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
    </div>
  );
}