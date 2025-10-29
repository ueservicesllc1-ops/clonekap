import React, { useState, useRef } from 'react';
import { Upload, Image, Video, Music, Type, X } from 'lucide-react';

interface AssetPanelProps {
  onAssetSelect: (asset: any) => void;
}

export const AssetPanel: React.FC<AssetPanelProps> = ({ onAssetSelect }) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'media' | 'text' | 'audio'>('upload');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (files: FileList) => {
    if (!files.length) return;

    setUploading(true);
    setUploadProgress(0);

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const uploadResult = await uploadFile(file);
        
        if (uploadResult) {
          onAssetSelect({
            type: getFileType(file.type),
            src: uploadResult.downloadUrl,
            name: file.name,
            size: file.size,
            duration: uploadResult.duration || 0
          });
        }
        
        setUploadProgress(((i + 1) / files.length) * 100);
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const uploadFile = async (file: File) => {
    try {
      // Get presigned upload URL
      const token = localStorage.getItem('accessToken');
      const response = await fetch('/api/upload-url', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fileName: file.name,
          contentType: file.type,
          fileType: getFileType(file.type)
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get upload URL');
      }

      const { uploadUrl, key } = await response.json();

      // Upload file through CORS proxy
      const uploadResponse = await fetch(uploadUrl, {
        method: 'PUT',
        body: file,
        headers: {
          'Content-Type': file.type,
        },
      });

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload file');
      }

      // Confirm upload
      const confirmResponse = await fetch('/api/upload/confirm', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          key,
          fileName: file.name,
          fileSize: file.size,
          contentType: file.type
        }),
      });

      if (!confirmResponse.ok) {
        throw new Error('Failed to confirm upload');
      }

      return await confirmResponse.json();
    } catch (error) {
      console.error('Upload error:', error);
      throw error;
    }
  };

  const getFileType = (mimeType: string): 'video' | 'audio' | 'image' | 'text' => {
    if (mimeType.startsWith('video/')) return 'video';
    if (mimeType.startsWith('audio/')) return 'audio';
    if (mimeType.startsWith('image/')) return 'image';
    return 'text';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    handleFileUpload(files);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      handleFileUpload(files);
    }
  };

  const addTextAsset = () => {
    onAssetSelect({
      type: 'text',
      text: 'New Text',
      name: 'Text Asset',
      size: 0
    });
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b">
        <h3 className="text-lg font-semibold">Assets</h3>
      </div>

      {/* Tabs */}
      <div className="flex border-b">
        <button
          onClick={() => setActiveTab('upload')}
          className={`flex-1 px-4 py-2 text-sm font-medium ${
            activeTab === 'upload' ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600' : 'text-gray-600'
          }`}
        >
          <Upload className="w-4 h-4 mx-auto mb-1" />
          Upload
        </button>
        <button
          onClick={() => setActiveTab('media')}
          className={`flex-1 px-4 py-2 text-sm font-medium ${
            activeTab === 'media' ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600' : 'text-gray-600'
          }`}
        >
          <Image className="w-4 h-4 mx-auto mb-1" />
          Media
        </button>
        <button
          onClick={() => setActiveTab('text')}
          className={`flex-1 px-4 py-2 text-sm font-medium ${
            activeTab === 'text' ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600' : 'text-gray-600'
          }`}
        >
          <Type className="w-4 h-4 mx-auto mb-1" />
          Text
        </button>
        <button
          onClick={() => setActiveTab('audio')}
          className={`flex-1 px-4 py-2 text-sm font-medium ${
            activeTab === 'audio' ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600' : 'text-gray-600'
          }`}
        >
          <Music className="w-4 h-4 mx-auto mb-1" />
          Audio
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-4">
        {activeTab === 'upload' && (
          <div className="space-y-4">
            {/* Upload Area */}
            <div
              className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors"
              onDrop={handleDrop}
              onDragOver={handleDragOver}
            >
              <Upload className="w-12 h-12 mx-auto text-gray-400 mb-4" />
              <p className="text-gray-600 mb-4">
                Drag and drop files here, or click to select
              </p>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="btn btn-primary"
                disabled={uploading}
              >
                {uploading ? 'Uploading...' : 'Select Files'}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="video/*,audio/*,image/*"
                onChange={handleFileInputChange}
                className="hidden"
              />
            </div>

            {/* Upload Progress */}
            {uploading && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Uploading...</span>
                  <span>{Math.round(uploadProgress)}%</span>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'media' && (
          <div className="space-y-4">
            <div className="text-center text-gray-500 py-8">
              <Image className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>No media files uploaded yet</p>
            </div>
          </div>
        )}

        {activeTab === 'text' && (
          <div className="space-y-4">
            <button
              onClick={addTextAsset}
              className="w-full btn btn-primary flex items-center justify-center space-x-2"
            >
              <Type className="w-4 h-4" />
              <span>Add Text</span>
            </button>
            
            <div className="space-y-2">
              <h4 className="font-medium text-sm text-gray-700">Text Templates</h4>
              <div className="space-y-2">
                <button
                  onClick={() => onAssetSelect({
                    type: 'text',
                    text: 'Title',
                    name: 'Title Template',
                    size: 0
                  })}
                  className="w-full text-left p-2 border rounded hover:bg-gray-50"
                >
                  Title
                </button>
                <button
                  onClick={() => onAssetSelect({
                    type: 'text',
                    text: 'Subtitle',
                    name: 'Subtitle Template',
                    size: 0
                  })}
                  className="w-full text-left p-2 border rounded hover:bg-gray-50"
                >
                  Subtitle
                </button>
                <button
                  onClick={() => onAssetSelect({
                    type: 'text',
                    text: 'Caption',
                    name: 'Caption Template',
                    size: 0
                  })}
                  className="w-full text-left p-2 border rounded hover:bg-gray-50"
                >
                  Caption
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'audio' && (
          <div className="space-y-4">
            <div className="text-center text-gray-500 py-8">
              <Music className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>No audio files uploaded yet</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
