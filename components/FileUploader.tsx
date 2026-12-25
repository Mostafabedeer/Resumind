import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { formatFileSize } from "../lib/utils";

interface FileUploaderProps {
  onFileSelect?: (file: File | null) => void;
  file?: File | null;
}

const FileUploader = ({ onFileSelect, file }: FileUploaderProps) => {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const file = acceptedFiles[0] || null;
      onFileSelect?.(file);
    },
    [onFileSelect],
  );

  const maxFileSize = 20 * 1024 * 1024; // 20MB in bytes

  const { getRootProps, getInputProps, isDragActive, acceptedFiles } =
    useDropzone({
      onDrop,
      multiple: false,
      accept: { "application/pdf": [".pdf"] },
      maxSize: maxFileSize,
    });

  return (
    <div className='w-full gradient-border'>
      <div {...getRootProps()}>
        <input {...getInputProps()} />

        <div className='space-y-4 cursor-pointer'>
          {file ? (
            <div
              className='uploader-selected-file'
              onClick={(e) => e.stopPropagation()}
            >
              <img src='/images/pdf.png' alt='pdf' className='size-6' />
              <div className='flex items-center space-x-3'>
                <div>
                  <p className='max-w-xs text-xs font-medium text-dark-blue-100'>
                    {file.name}
                  </p>
                  <p className='text-sm text-dark-200'>
                    {formatFileSize(file.size)}
                  </p>
                </div>
              </div>
              <button
                type='button'
                className='p-2 cursor-pointer'
                aria-label='Remove selected file'
                onClick={(e) => {
                  e.stopPropagation();
                  onFileSelect?.(null);
                }}
              >
                <span
                  aria-hidden='true'
                  className='icon-mask icon-cross size-4 text-dark-blue-100'
                />
              </button>
            </div>
          ) : (
            <div>
              <div className='mx-auto w-16 h-16 flex items-center justify-center mb-2'>
                <img src='/icons/info.svg' alt='upload' className='size-12' />
              </div>
              <p className='text-dark-200'>
                <span className='font-semibold'>Click to upload</span> or drag
                and drop
              </p>
              <p className='text-dark-200 text-sm'>
                PDF (max {formatFileSize(maxFileSize)})
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default FileUploader;
