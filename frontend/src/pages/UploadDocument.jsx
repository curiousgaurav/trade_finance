import React from "react";
import DocumentUpload from "../components/DocumentUpload";

function UploadDocument() {
  const role = localStorage.getItem("role") || "";
  
  return (
    <div>
      <DocumentUpload userRole={role} />
    </div>
  );
}

export default UploadDocument;