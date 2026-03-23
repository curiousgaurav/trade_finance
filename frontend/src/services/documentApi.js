import API from "./api";

const uploadDocument = async (file, setProgress, formData) => {
  const data = new FormData();

  data.append("file", file);
  data.append("doc_type", formData.doc_type);
  data.append("doc_number", formData.doc_number);
  data.append("issued_at", formData.issued_at + "T00:00:00"); // Convert to ISO format

  await API.post("/documents/upload", data, {
    headers: {
      "Content-Type": "multipart/form-data",
    },

    onUploadProgress: (progressEvent) => {
      const percent = Math.round(
        (progressEvent.loaded * 100) / progressEvent.total
      );
      setProgress(percent);
    },
  });
};

export default uploadDocument;