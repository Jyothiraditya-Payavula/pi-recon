"use client";

import React, { useState, useRef } from "react";
import { UploadCloud, FileText, CheckCircle, XCircle, Loader } from "lucide-react";
import axios from "axios";

// Types for our upload system
type UploadStatus = "idle" | "uploading" | "success" | "error";

interface UploadedFile {
  id: string;
  name: string;
  status: UploadStatus;
  progress?: number;
  errorMessage?: string;
  uploadDate: string;
  size?: number;
}

export default function UploadsPage() {
  const [uploadStatus, setUploadStatus] = useState<UploadStatus>("idle");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([
    {
      id: "UPL-001-sample",
      name: "bank_statements_jan_2024.csv",
      status: "success",
      uploadDate: "2024-01-15T10:30:00Z",
      size: 1024000
    },
    {
      id: "UPL-002-sample", 
      name: "credit_card_dec_2023.xlsx",
      status: "success",
      uploadDate: "2024-01-14T15:45:00Z",
      size: 2048000
    }
  ]);

  // Use useRef to generate unique IDs
  const fileIdCounter = useRef(1000);

  // Replace with your actual API Gateway endpoint
  // For testing, you can use a mock endpoint like https://httpbin.org/post
  const API_ENDPOINT = "https://httpbin.org/post"; // Change this to your actual API Gateway URL

  const generateUniqueId = () => {
    fileIdCounter.current += 1;
    return `UPL-${fileIdCounter.current}-${Date.now()}`;
  };

  const onSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length > 0) {
      await uploadFiles(files);
    }
    // Clear the input to allow re-uploading the same file
    e.target.value = '';
  };

  const onDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      await uploadFiles(files);
    }
  };

  const uploadFiles = async (files: File[]) => {
    for (const file of files) {
      await uploadSingleFile(file);
    }
  };

  const uploadSingleFile = async (file: File) => {
    // Validate file type
    const allowedTypes = ['.csv', '.xls', '.xlsx'];
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();

    if (!allowedTypes.includes(fileExtension)) {
      const newFile: UploadedFile = {
        id: generateUniqueId(),
        name: file.name,
        status: "error",
        errorMessage: "File type not supported. Please upload CSV, XLS, or XLSX files.",
        uploadDate: new Date().toISOString(),
        size: file.size
      };
      setUploadedFiles(prev => [newFile, ...prev]);
      return;
    }

    // Create new upload entry with unique ID
    const newFileId = generateUniqueId();
    const newFile: UploadedFile = {
      id: newFileId,
      name: file.name,
      status: "uploading",
      progress: 0,
      uploadDate: new Date().toISOString(),
      size: file.size
    };

    // Add to uploads list
    setUploadedFiles(prev => [newFile, ...prev]);
    setUploadStatus("uploading");
    setUploadProgress(0);

    // Prepare form data
    const formData = new FormData();
    formData.append('file', file);
    formData.append('filename', file.name);

    try {
      console.log('Starting upload for:', file.name);
      console.log('API Endpoint:', API_ENDPOINT);

      const response = await axios.post(API_ENDPOINT, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const progress = Math.round((progressEvent.loaded / progressEvent.total) * 100);
            setUploadProgress(progress);

            // Update the specific file's progress
            setUploadedFiles(prev => prev.map(f => 
              f.id === newFileId 
                ? { ...f, progress }
                : f
            ));
          }
        },
        timeout: 30000, // 30 second timeout
      });

      console.log('Upload response:', response.data);

      // Success
      setUploadStatus("success");
      setUploadedFiles(prev => prev.map(f => 
        f.id === newFileId 
          ? { ...f, status: "success", progress: 100 }
          : f
      ));

      // Reset after delay
      setTimeout(() => {
        setUploadStatus("idle");
        setUploadProgress(0);
      }, 2000);

    } catch (error: any) {
      console.error('Upload failed:', error);

      let errorMessage = "Upload failed. Please try again.";

      if (error.code === 'ECONNABORTED') {
        errorMessage = "Upload timeout. Please check your connection and try again.";
      } else if (error.response) {
        // Server responded with error status
        errorMessage = `Upload failed: ${error.response.status} ${error.response.statusText}`;
        console.log('Error response:', error.response.data);
      } else if (error.request) {
        // Request was made but no response received
        errorMessage = "No response from server. Please check your API endpoint.";
      }

      setUploadStatus("error");
      setUploadedFiles(prev => prev.map(f => 
        f.id === newFileId 
          ? { 
              ...f, 
              status: "error", 
              errorMessage: errorMessage
            }
          : f
      ));

      // Reset after delay
      setTimeout(() => {
        setUploadStatus("idle");
        setUploadProgress(0);
      }, 3000);
    }
  };

  const getStatusIcon = (status: UploadStatus) => {
    switch (status) {
      case "uploading":
        return <Loader className="h-4 w-4 animate-spin text-blue-600" />;
      case "success":
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "error":
        return <XCircle className="h-4 w-4 text-red-600" />;
      default:
        return <FileText className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusText = (file: UploadedFile) => {
    switch (file.status) {
      case "uploading":
        return `Uploading... ${file.progress || 0}%`;
      case "success":
        return "Completed";
      case "error":
        return file.errorMessage || "Failed";
      default:
        return "Pending";
    }
  };

  const getStatusColor = (status: UploadStatus) => {
    switch (status) {
      case "uploading":
        return "text-blue-600";
      case "success":
        return "text-green-600";
      case "error":
        return "text-red-600";
      default:
        return "text-gray-600";
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const clearFile = (fileId: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== fileId));
  };

  return (
    <div className="p-6 grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">File Uploads</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Upload bank statements and transaction files for reconciliation
        </p>

        {/* API Status Indicator */}
        <div className="mt-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            API Endpoint: 
            <code className="bg-gray-100 px-1 rounded text-xs">
              {API_ENDPOINT.length > 50 ? API_ENDPOINT.substring(0, 50) + '...' : API_ENDPOINT}
            </code>
            {API_ENDPOINT.includes('httpbin.org') && (
              <span className="text-orange-600">(Demo/Test endpoint)</span>
            )}
          </span>
        </div>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={onDrop}
          className={`mt-6 rounded-lg border border-dashed p-10 text-center bg-card transition-colors ${
            uploadStatus === "uploading" 
              ? "border-blue-400 bg-blue-50" 
              : "border-gray-300 hover:border-gray-400"
          }`}
        >
          {uploadStatus === "uploading" ? (
            <Loader className="mx-auto h-8 w-8 text-blue-600 animate-spin" />
          ) : (
            <UploadCloud className="mx-auto h-8 w-8 text-muted-foreground" />
          )}

          <div className="mt-3 text-sm font-medium">
            {uploadStatus === "uploading" ? "Uploading files..." : "Upload bank statements"}
          </div>

          <p className="text-xs text-muted-foreground">
            {uploadStatus === "uploading" 
              ? `Upload progress: ${uploadProgress}%`
              : "Drag & drop CSV, XLS, or XLSX files, or click to browse"
            }
          </p>

          {/* Progress Bar */}
          {uploadStatus === "uploading" && (
            <div className="mt-4 w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300 ease-out"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          )}

          <div className="mt-5">
            <label className={`inline-flex items-center gap-2 h-9 px-3 rounded-md border cursor-pointer text-sm transition-colors ${
              uploadStatus === "uploading"
                ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                : "bg-background hover:bg-accent"
            }`}>
              <input 
                type="file" 
                multiple 
                accept=".csv,.xls,.xlsx"
                className="hidden" 
                onChange={onSelect}
                disabled={uploadStatus === "uploading"}
              />
              {uploadStatus === "uploading" ? "Uploading..." : "Choose Files"}
            </label>
          </div>
        </div>

        {/* Upload Status Messages */}
        {uploadStatus === "success" && (
          <div className="mt-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded-md">
            ✅ File uploaded successfully!
          </div>
        )}

        {uploadStatus === "error" && (
          <div className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-md">
            ❌ Upload failed. Please check your API endpoint and try again.
          </div>
        )}
      </div>

      <aside>
        <div className="rounded-lg border p-4">
          <div className="font-semibold">Recent Uploads</div>
          <div className="mt-3 space-y-3">
            {uploadedFiles.length === 0 ? (
              <div className="text-sm text-muted-foreground text-center py-4">
                No uploads yet
              </div>
            ) : (
              uploadedFiles.map((file) => (
                <div key={file.id} className="rounded-md border p-3 relative">
                  <div className="flex items-center gap-2 mb-2">
                    {getStatusIcon(file.status)}
                    <div className="text-sm font-medium truncate flex-1" title={file.name}>
                      {file.name}
                    </div>
                    {file.status !== "uploading" && (
                      <button
                        onClick={() => clearFile(file.id)}
                        className="text-gray-400 hover:text-red-600 text-xs"
                        title="Remove from list"
                      >
                        ×
                      </button>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    ID: {file.id}
                  </div>
                  {file.size && (
                    <div className="text-xs text-muted-foreground">
                      Size: {formatFileSize(file.size)}
                    </div>
                  )}
                  <div className="mt-2 text-xs">
                    <span className={getStatusColor(file.status)}>
                      {getStatusText(file)}
                    </span>
                  </div>
                  {file.status === "uploading" && file.progress !== undefined && (
                    <div className="mt-2 w-full bg-gray-200 rounded-full h-1">
                      <div 
                        className="bg-blue-600 h-1 rounded-full transition-all duration-300"
                        style={{ width: `${file.progress}%` }}
                      />
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}