import { useState } from "react";
import Navbar from "../../components/Navbar";
import Uploader from "../../components/FileUploader";
import FileUploader from "../../components/FileUploader";
import { usePuterStore } from "../../lib/puter";
import { convertPdfToImage } from "../../lib/pdf2img";
import { parseFeedback } from "../../lib/feedback";
import { generateUUID } from "../../lib/utils";
import { prepareInstructions } from "../../constants";
import { useNavigate } from "react-router";
import { createSeoMeta } from "../lib/seo";

export function meta() {
  return createSeoMeta({
    title: "Analyze Your Resume | Resumind",
    description:
      "Upload a PDF resume and compare it with a job description to receive an AI-powered ATS score and actionable improvement tips.",
    noIndex: true,
  });
}

function Upload() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusText, setStatusText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const { fs, kv, ai, isLoading } = usePuterStore();
  const navigate = useNavigate();

  async function handleAnaylzeResume(
    companyName: string,
    jobTitle: string,
    jobDescription: string,
    file: File,
  ) {
    setIsProcessing(true);
    setStatusText("Preparing your resume...");

    setStatusText("Uploadin your resume...");
    const uploadedFile = await fs.upload([file]);
    if (!uploadedFile) {
      setStatusText("Error:failed to upload your resume.");
      return;
    }

    setStatusText("Converting your resume to image...");
    const imageFile = await convertPdfToImage(file);

    if (!imageFile.file) {
      setStatusText("Error:failed to convert your resume to image.");
      return;
    }

    const uploadedImage = await fs.upload([imageFile.file]);

    if (!uploadedImage) {
      setStatusText("Error:failed to upload your resume image.");
      return;
    }

    setStatusText("Preparing you data...");

    const uuid = generateUUID();

    const data = {
      id: uuid,
      resumePath: uploadedFile.path,
      imagePath: uploadedImage?.path,
      companyName,
      jobTitle,
      jobDescription,
      feedback: "",
    };

    kv.set(`resume:${uuid}`, JSON.stringify(data));

    setStatusText("Analyzing...");

    try {
      const feedback = await ai.feedback(
        uploadedImage.path,
        prepareInstructions({ jobTitle, jobDescription }),
      );
      const content = feedback?.message?.content;

      if (!content) {
        setStatusText(
          "Error: failed to analyze resume. The AI returned no feedback.",
        );
        return;
      }

      data.feedback = parseFeedback(content);
    } catch (error) {
      console.error("Failed to process AI feedback:", error);
      setStatusText(
        "Error: failed to analyze resume feedback. Please try again.",
      );
      return;
    }

    kv.set(`resume:${uuid}`, JSON.stringify(data));

    setStatusText("Anaylsis complete, redircting....");

    navigate(`/resume/${uuid}`);
  }

  function handleSelectedFile(file: File | null) {
    setFile(file);
  }

  function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget.closest("form");
    if (!form) return;
    const formData = new FormData(form);

    const companyName = formData.get("company-name") as string;
    const jobTitle = formData.get("job-title") as string;
    const jobDescription = formData.get("job-description") as string;

    if (!file) return;

    handleAnaylzeResume(companyName, jobTitle, jobDescription, file);
  }
  return (
    <div className='page-background min-h-dvh py-3'>
      <div className='page-container'>
        <Navbar />
        <section className='main-section'>
          <div className='page-heading'>
            <h1>smart feedback for your dream job</h1>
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
                    <textarea
                      id='job-description'
                      name='job-description'
                      rows={5}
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
                <h2>{statusText}</h2>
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
