import { useState } from "react";
import Navbar from "../../components/Navbar";
import Uploader from "../../components/FileUploader";
import FileUploader from "../../components/FileUploader";

function Upload() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [file, setFile] = useState<File | null>(null);

  function handleSelectedFile(file: File | null) {
    setFile(file);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget.closest("form");
    if (!form) return;
    const formData = new FormData(form);

    const companyName = formData.get("company-name") as string;
    const jobTitle = formData.get("job-title") as string;
    const jobDescription = formData.get("job-description") as string;

    console.log({
      companyName,
      jobTitle,
      jobDescription,
    });
  }
  return (
    <div className='page-background min-h-dvh py-3'>
      <div className='page-container'>
        <Navbar />
        <section className='main-section'>
          <div className='page-heading'>
            <h1>smart feedback for your dreak job</h1>
            {!isProcessing ? (
              <div>
                <h2>Drop your resmue for ATS score and improvment tips</h2>
                <form onSubmit={handleSubmit} className='my-7 sm:my-10'>
                  <div className='form-div'>
                    <label htmlFor='company-name'>Company Name</label>
                    <input
                      type='text'
                      id='company-name'
                      name='company-name'
                      required
                    />
                  </div>
                  <div className='form-div'>
                    <label htmlFor='job-title'>Job Title</label>
                    <input
                      type='text'
                      id='job-title'
                      name='job-title'
                      required
                    />
                  </div>
                  <div className='form-div'>
                    <label htmlFor='job-description'>Job Description</label>
                    <input
                      type='text'
                      id='job-description'
                      name='job-description'
                      required
                    />
                  </div>
                  <div className='form-div'>
                    <label htmlFor='job-description'>Upload Resume</label>
                    <FileUploader
                      onFileSelect={handleSelectedFile}
                      file={file}
                    />
                  </div>
                  <button type='submit' className='primary-button'>
                    Analyze Resume
                  </button>
                </form>
              </div>
            ) : (
              <div>
                <h2>processing your resume...</h2>
                <img
                  src='/public/images/resume-scan.gif'
                  alt='Processing...'
                  className='mx-auto mb-4 w-60 '
                />
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default Upload;
