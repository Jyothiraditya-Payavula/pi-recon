"use client";

import React, { useState, useRef } from "react";
import { UploadCloud, FileText, CheckCircle, XCircle, Loader, CreditCard, FileIcon } from "lucide-react";
import axios from "axios";

// Types for our upload system
type UploadStatus = "idle" | "uploading" | "success" | "error";
type FileType = "csv" | "pdf" | "unknown";

interface UploadedFile {
  id: string;
  name: string;
  status: UploadStatus;
  progress?: number;
  errorMessage?: string;
  uploadDate: string;
  size?: number;
  fileType: FileType;
  detectedProvider?: string;
  uploadMessage?: string;
  paymentMethods?: string[]; // Array of all payment methods found
}

export default function UploadsPage() {
  const [uploadStatus, setUploadStatus] = useState<UploadStatus>("idle");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [currentUploadMessage, setCurrentUploadMessage] = useState<string>("");
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([
    {
      id: "UPL-001-sample",
      name: "bank_statements_jan_2024.csv",
      status: "success",
      uploadDate: "2024-01-15T10:30:00Z",
      size: 1024000,
      fileType: "csv",
      detectedProvider: "Visa",
      uploadMessage: "Uploaded Visa transaction data",
      paymentMethods: ["Visa", "MasterCard"]
    },
    {
      id: "UPL-002-sample",
      name: "payment_receipt.pdf",
      status: "success",
      uploadDate: "2024-01-14T15:45:00Z",
      size: 2048000,
      fileType: "pdf",
      uploadMessage: "Uploaded PDF document"
    }
  ]);

  const fileIdCounter = useRef(1000);

  // Replace with your actual AWS API Gateway endpoint
  const API_ENDPOINT = "https://your-api-gateway-url.amazonaws.com/prod/upload";

  const generateUniqueId = () => {
    fileIdCounter.current += 1;
    return `UPL-${fileIdCounter.current}-${Date.now()}`;
  };

  const detectFileType = (fileName: string): FileType => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    if (extension === 'csv') return 'csv';
    if (extension === 'pdf') return 'pdf';
    return 'unknown';
  };

  const parseCSVForPaymentMethods = async (file: File): Promise<{ isValid: boolean; primaryProvider: string; allMethods: string[] }> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const csvContent = e.target?.result as string;
          const lines = csvContent.split('\n').filter(line => line.trim() !== '');
          
          if (lines.length < 2) {
            resolve({ isValid: false, primaryProvider: '', allMethods: [] });
            return;
          }

          // Parse headers and find payment_method column
          const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/"/g, ''));
          const paymentMethodIndex = headers.findIndex(header => 
            header.includes('payment_method') || 
            header.includes('payment method') ||
            header.includes('paymentmethod')
          );

          if (paymentMethodIndex === -1) {
            resolve({ isValid: false, primaryProvider: '', allMethods: [] });
            return;
          }

          // Extract all payment methods from the data
          const paymentMethods = new Set<string>();
          let primaryProvider = '';

          for (let i = 1; i < lines.length; i++) {
            const row = lines[i].split(',');
            if (row.length > paymentMethodIndex) {
              const paymentMethod = row[paymentMethodIndex]?.trim().replace(/"/g, '');
              if (paymentMethod && paymentMethod !== '') {
                // Clean up the payment method value
                const cleanedMethod = paymentMethod.toLowerCase();
                
                // Map various payment method formats to standard names
                let standardName = '';
                if (cleanedMethod.includes('visa')) {
                  standardName = 'Visa';
                } else if (cleanedMethod.includes('mastercard') || cleanedMethod.includes('master card')) {
                  standardName = 'MasterCard';
                } else if (cleanedMethod.includes('paypal')) {
                  standardName = 'PayPal';
                } else if (cleanedMethod.includes('american express') || cleanedMethod.includes('amex')) {
                  standardName = 'American Express';
                } else if (cleanedMethod.includes('discover')) {
                  standardName = 'Discover';
                } else if (cleanedMethod.includes('stripe')) {
                  standardName = 'Stripe';
                } else if (cleanedMethod.includes('square')) {
                  standardName = 'Square';
                } else if (cleanedMethod.includes('apple pay')) {
                  standardName = 'Apple Pay';
                } else if (cleanedMethod.includes('google pay')) {
                  standardName = 'Google Pay';
                } else if (cleanedMethod.includes('samsung pay')) {
                  standardName = 'Samsung Pay';
                } else if (cleanedMethod.includes('credit') || cleanedMethod.includes('debit')) {
                  standardName = 'Credit/Debit Card';
                } else {
                  // Use the original value if we can't map it
                  standardName = paymentMethod;
                }
                
                paymentMethods.add(standardName);
                
                // Set primary provider (first one found, or most common one)
                if (primaryProvider === '' || standardName === 'Visa' || standardName === 'MasterCard') {
                  primaryProvider = standardName;
                }
              }
            }
          }

          const allMethods = Array.from(paymentMethods);
          
          resolve({ 
            isValid: allMethods.length > 0, 
            primaryProvider: primaryProvider || allMethods[0] || '',
            allMethods: allMethods
          });

        } catch (error) {
          console.error('Error parsing CSV:', error);
          resolve({ isValid: false, primaryProvider: '', allMethods: [] });
        }
      };
      
      reader.onerror = () => {
        resolve({ isValid: false, primaryProvider: '', allMethods: [] });
      };
      
      reader.readAsText(file);
    });
  };

  const generateUploadMessage = (fileType: FileType, primaryProvider?: string, allMethods?: string[]): string => {
    if (fileType === 'pdf') {
      return "Uploading PDF document...";
    } else if (fileType === 'csv' && primaryProvider) {
      if (allMethods && allMethods.length > 1) {
        return `Uploading ${primaryProvider} and ${allMethods.length - 1} other payment method${allMethods.length > 2 ? 's' : ''} data...`;
      } else {
        return `Uploading ${primaryProvider} transaction data...`;
      }
    } else if (fileType === 'csv') {
      return "Uploading CSV transaction data...";
    } else {
      return "Uploading file...";
    }
  };

  const onSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length > 0) {
      await uploadFiles(files);
    }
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
    const fileType = detectFileType(file.name);
    
    // Validate file type
    if (fileType === 'unknown') {
      const newFile: UploadedFile = {
        id: generateUniqueId(),
        name: file.name,
        status: "error",
        errorMessage: "File type not supported. Please upload CSV or PDF files only.",
        uploadDate: new Date().toISOString(),
        size: file.size,
        fileType: 'unknown'
      };
      setUploadedFiles(prev => [newFile, ...prev]);
      return;
    }

    let primaryProvider = '';
    let allPaymentMethods: string[] = [];
    let uploadMessage = '';

    // For CSV files, parse content to detect payment methods
    if (fileType === 'csv') {
      const csvAnalysis = await parseCSVForPaymentMethods(file);
      if (!csvAnalysis.isValid) {
        const newFile: UploadedFile = {
          id: generateUniqueId(),
          name: file.name,
          status: "error",
          errorMessage: "Invalid CSV file. No 'payment_method' column found or no valid payment methods detected. Please ensure your CSV has a 'payment_method' column with valid payment data.",
          uploadDate: new Date().toISOString(),
          size: file.size,
          fileType: 'csv'
        };
        setUploadedFiles(prev => [newFile, ...prev]);
        return;
      }
      primaryProvider = csvAnalysis.primaryProvider;
      allPaymentMethods = csvAnalysis.allMethods;
    }

    uploadMessage = generateUploadMessage(fileType, primaryProvider, allPaymentMethods);
    setCurrentUploadMessage(uploadMessage);

    // Create new upload entry
    const newFileId = generateUniqueId();
    const newFile: UploadedFile = {
      id: newFileId,
      name: file.name,
      status: "uploading",
      progress: 0,
      uploadDate: new Date().toISOString(),
      size: file.size,
      fileType,
      detectedProvider: primaryProvider,
      paymentMethods: allPaymentMethods,
      uploadMessage
    };

    setUploadedFiles(prev => [newFile, ...prev]);
    setUploadStatus("uploading");
    setUploadProgress(0);

    // Prepare form data for AWS S3 upload
    const formData = new FormData();
    formData.append('file', file);
    formData.append('filename', file.name);
    formData.append('fileType', fileType);
    if (primaryProvider) {
      formData.append('primaryPaymentProvider', primaryProvider);
    }
    if (allPaymentMethods.length > 0) {
      formData.append('allPaymentMethods', JSON.stringify(allPaymentMethods));
    }

    try {
      console.log('Starting upload for:', file.name);
      console.log('File Type:', fileType);
      console.log('Primary Provider:', primaryProvider);
      console.log('All Payment Methods:', allPaymentMethods);
      console.log('API Endpoint:', API_ENDPOINT);

      const response = await axios.post(API_ENDPOINT, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const progress = Math.round((progressEvent.loaded / progressEvent.total) * 100);
            setUploadProgress(progress);

            setUploadedFiles(prev => prev.map(f =>
              f.id === newFileId
                ? { ...f, progress }
                : f
            ));
          }
        },
        timeout: 60000, // 60 second timeout for larger files
      });

      console.log('Upload response:', response.data);

      // Success
      setUploadStatus("success");
      const successMessage = fileType === 'csv' && allPaymentMethods.length > 0 
        ? `Successfully uploaded CSV with ${allPaymentMethods.join(', ')} payment methods`
        : `Successfully uploaded ${fileType.toUpperCase()}`;
        
      setUploadedFiles(prev => prev.map(f =>
        f.id === newFileId
          ? { 
            ...f, 
            status: "success", 
            progress: 100,
            uploadMessage: successMessage
          }
          : f
      ));

      setTimeout(() => {
        setUploadStatus("idle");
        setUploadProgress(0);
        setCurrentUploadMessage("");
      }, 2000);

    } catch (error: any) {
      console.error('Upload failed:', error);

      let errorMessage = "Upload failed. Please try again.";

      if (error.code === 'ECONNABORTED') {
        errorMessage = "Upload timeout. Please check your connection and try again.";
      } else if (error.response) {
        errorMessage = `Upload failed: ${error.response.status} ${error.response.statusText}`;
        console.log('Error response:', error.response.data);
      } else if (error.request) {
        errorMessage = "No response from server. Please check your AWS API Gateway endpoint.";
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

      setTimeout(() => {
        setUploadStatus("idle");
        setUploadProgress(0);
        setCurrentUploadMessage("");
      }, 3000);
    }
  };

  const getStatusIcon = (status: UploadStatus, fileType?: FileType) => {
    switch (status) {
      case "uploading":
        return <Loader className="h-4 w-4 animate-spin text-blue-600" />;
      case "success":
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "error":
        return <XCircle className="h-4 w-4 text-red-600" />;
      default:
        return fileType === 'csv' ? 
          <FileText className="h-4 w-4 text-gray-400" /> : 
          <FileIcon className="h-4 w-4 text-gray-400" />;
    }
  };

  const getFileTypeIcon = (fileType: FileType) => {
    switch (fileType) {
      case 'csv':
        return <FileText className="h-4 w-4 text-green-600" />;
      case 'pdf':
        return <FileIcon className="h-4 w-4 text-red-600" />;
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
          Upload bank statements (CSV) and transaction receipts (PDF) for reconciliation
        </p>

        {/* API Status Indicator */}
        <div className="mt-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            AWS S3 Endpoint:
            <code className="bg-gray-100 px-1 rounded text-xs">
              {API_ENDPOINT.length > 50 ? API_ENDPOINT.substring(0, 50) + '...' : API_ENDPOINT}
            </code>
            {!API_ENDPOINT.includes('amazonaws.com') && (
              <span className="text-orange-600">(Please configure AWS API Gateway)</span>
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
            <div className="flex flex-col items-center gap-2">
              <Loader className="mx-auto h-8 w-8 text-blue-600 animate-spin" />
              {currentUploadMessage && (
                <div className="flex items-center gap-2 text-sm text-blue-700">
                  <CreditCard className="h-4 w-4" />
                  {currentUploadMessage}
                </div>
              )}
            </div>
          ) : (
            <UploadCloud className="mx-auto h-8 w-8 text-muted-foreground" />
          )}

          <div className="mt-3 text-sm font-medium">
            {uploadStatus === "uploading" ? "Processing upload..." : "Upload payment files"}
          </div>

          <p className="text-xs text-muted-foreground">
            {uploadStatus === "uploading"
              ? `Upload progress: ${uploadProgress}%`
              : "Drag & drop CSV or PDF files, or click to browse"
            }
          </p>
          
          <p className="text-xs text-gray-400 mt-1">
            CSV files must contain a 'payment_method' column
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
                accept=".csv,.pdf"
                className="hidden"
                onChange={onSelect}
                disabled={uploadStatus === "uploading"}
              />
              {uploadStatus === "uploading" ? "Processing..." : "Choose Files"}
            </label>
          </div>
        </div>

        {/* Upload Status Messages */}
        {uploadStatus === "success" && (
          <div className="mt-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded-md">
            ✅ File uploaded successfully to AWS S3!
          </div>
        )}

        {uploadStatus === "error" && (
          <div className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-md">
            ❌ Upload failed. Please check your AWS configuration and try again.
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
                    {getStatusIcon(file.status, file.fileType)}
                    <div className="text-sm font-medium truncate flex-1" title={file.name}>
                      {file.name}
                    </div>
                    <div className="flex items-center gap-1">
                      {getFileTypeIcon(file.fileType)}
                      <span className="text-xs text-gray-500 uppercase">{file.fileType}</span>
                    </div>
                    {file.status !== "uploading" && (
                      <button
                        onClick={() => clearFile(file.id)}
                        className="text-gray-400 hover:text-red-600 text-xs ml-2"
                        title="Remove from list"
                      >
                        ×
                      </button>
                    )}
                  </div>
                  
                  {file.paymentMethods && file.paymentMethods.length > 0 && (
                    <div className="text-xs mb-1">
                      <div className="text-blue-600 font-medium">
                        Payment Methods: {file.paymentMethods.join(', ')}
                      </div>
                    </div>
                  )}
                  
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
                  
                  {file.uploadMessage && file.status !== "error" && (
                    <div className="mt-1 text-xs text-gray-600">
                      {file.uploadMessage}
                    </div>
                  )}
                  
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
