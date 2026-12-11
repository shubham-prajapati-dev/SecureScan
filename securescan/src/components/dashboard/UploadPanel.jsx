import React, { useRef, useState } from "react";

function UploadPanel({ onFileSelect }) {

  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const openFilePicker = () => {
    inputRef.current?.click();
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) onFileSelect(file);
  };

  const handleFileChange = (event) => {

    const file = event.target.files?.[0];

    if (file) {
      onFileSelect(file);
    }
  };

  return (
    <>
      <div className="upload-panel">

        <div
          className={isDragging ? "upload-area upload-area-dragging" : "upload-area"}
          onClick={openFilePicker}
          onDragEnter={(event) => { event.preventDefault(); setIsDragging(true); }}
          onDragOver={(event) => { event.preventDefault(); setIsDragging(true); }}
          onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setIsDragging(false); }}
          onDrop={handleDrop}
          role="button"
          tabIndex={0}
          onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openFilePicker(); } }}
          style={isDragging ? { borderColor: "#2563eb", background: "#eff6ff", outline: "2px dashed #2563eb", outlineOffset: "-7px" } : undefined}
        >

          <div className="cloud-icon">
            ☁️
          </div>

          <h2>
            Drag & drop files here
          </h2>

          <p>
            or
          </p>

          <button
            type="button"
            className="choose-files"
            onClick={(event) => {
              event.stopPropagation();
              openFilePicker();
            }}
          >
            Choose Files
          </button>

          <span>
            Supports: .exe, .dll, .js, .pdf,
            .docx, .zip, .rar and more
          </span>

        </div>

      </div>

      <input
        ref={inputRef}
        type="file"
        hidden
        onChange={handleFileChange}
      />
    </>
  );
}

export default UploadPanel;