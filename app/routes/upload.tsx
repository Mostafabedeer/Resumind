import { useState } from "react";
import Navbar from "../../components/Navbar";
import FileUploader from "../../components/FileUploader";
import { usePuterStore } from "../../lib/puter";
import { convertPdfToImage } from "../../lib/pdf2img";
import { parseFeedback } from "../../lib/feedback";
import { generateUUID } from "../../lib/utils";
import { prepareInstructions } from "../../constants";
import { Link, useNavigate } from "react-router";
import { createSeoMeta } from "../lib/seo";
import {
  deleteStoredResume,
  isStorageQuotaError,
  keepLatestResumes,
  listStoredResumes,
  sortResumesNewestFirst,
} from "../../lib/resume-storage";

export function meta() {
  return createSeoMeta({
    title: "Review Your Resume | Rolefit",
    description:
      "Upload a PDF resume and compare it with a job description to receive an AI-powered ATS score and actionable improvement tips.",
    noIndex: true,
  });
}

function Upload() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusText, setStatusText] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [savedResumeId, setSavedResumeId] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const { fs, kv, ai } = usePuterStore();
  const navigate = useNavigate();

  async function handleAnaylzeResume(
    companyName: string,
    jobTitle: string,
    jobDescription: string,
    file: File,
  ) {
    setIsProcessing(true);
    setErrorMessage("");
    setSavedResumeId("");
    setStatusText("Preparing your resume...");

    let existingResumes: Resume[] = [];
    let uploadedResumePath = "";
    let uploadedImagePath = "";
    let recordSaved = false;
    let removedForQuota = false;
    const submittedAt = new Date().toISOString();

    const uploadWithQuotaRetry = async (uploadFile: File | Blob) => {
      let uploadedFile: FSItem | undefined;

      try {
        uploadedFile = await fs.upload([uploadFile]);
      } catch (error) {
        if (removedForQuota || !isStorageQuotaError(error)) throw error;

        const orderedResumes = sortResumesNewestFirst(existingResumes);
        const oldestResume = orderedResumes[orderedResumes.length - 1];
        if (!oldestResume) throw error;

        await deleteStoredResume(oldestResume, fs.delete, kv.delete);
        existingResumes = existingResumes.filter(
          (resume) => resume.id !== oldestResume.id,
        );
        removedForQuota = true;
        uploadedFile = await fs.upload([uploadFile]);
      }

      if (!uploadedFile) {
        throw new Error("Puter could not upload the file. Please try again.");
      }

      return uploadedFile;
    };

    try {
      setStatusText("Checking your saved submissions...");
      existingResumes = await listStoredResumes(kv.list);
      existingResumes = await keepLatestResumes(
        existingResumes,
        fs.delete,
        kv.delete,
      );

      setStatusText("Uploading your resume...");
      const uploadedFile = await uploadWithQuotaRetry(file);
      uploadedResumePath = uploadedFile.path;

      setStatusText("Converting your resume to an image...");
      const imageFile = await convertPdfToImage(file);
      if (!imageFile.file) {
        throw new Error("Could not convert your resume to an image.");
      }

      setStatusText("Uploading your resume preview...");
      const uploadedImage = await uploadWithQuotaRetry(imageFile.file);
      uploadedImagePath = uploadedImage.path;

      setStatusText("Analyzing your resume...");
      const feedback = await ai.feedback(
        uploadedImage.path,
        prepareInstructions({ jobTitle, jobDescription }),
      );
      const content = feedback?.message?.content;

      if (!content) {
        throw new Error("The AI returned no resume feedback.");
      }

      const uuid = generateUUID();
      const data: Resume = {
        id: uuid,
        createdAt: submittedAt,
        resumePath: uploadedFile.path,
        imagePath: uploadedImage.path,
        companyName,
        jobTitle,
        jobDescription,
        feedback: parseFeedback(content),
      };

      setStatusText("Saving your review...");
      const saved = await kv.set(`resume:${uuid}`, JSON.stringify(data));
      if (saved !== true) {
        throw new Error("Could not save your review to Puter.");
      }
      recordSaved = true;

      try {
        await keepLatestResumes(
          [...existingResumes, data],
          fs.delete,
          kv.delete,
        );
      } catch (error) {
        console.error("Review saved, but old submissions were not pruned:", error);
        setSavedResumeId(uuid);
        setErrorMessage(
          "Your review was saved, but some older submissions could not be removed from Puter storage. Open your review or visit the dashboard to retry cleanup.",
        );
        setIsProcessing(false);
        return;
      }

      setStatusText("Analysis complete. Opening your review...");
      navigate(`/resume/${uuid}`);
    } catch (error) {
      console.error("Failed to process resume submission:", error);

      let cleanupFailed = false;
      if (!recordSaved) {
        for (const path of [uploadedResumePath, uploadedImagePath]) {
          if (!path) continue;
          try {
            await fs.delete(path);
          } catch (cleanupError) {
            cleanupFailed = true;
            console.error(`Failed to clean up uploaded file ${path}:`, cleanupError);
          }
        }
      }

      const message = isStorageQuotaError(error)
        ? "Puter storage is full. Remove other files from your Puter account and try again."
        : error instanceof Error
          ? error.message
          : "Something went wrong while processing your resume.";
      setErrorMessage(
        `${message}${cleanupFailed ? " Some temporary files may remain in Puter storage." : ""}`,
      );
      setIsProcessing(false);
    }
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
                {errorMessage && (
                  <div className='my-4 text-sm text-red-600' role='alert'>
                    {errorMessage}{" "}
                    {savedResumeId && (
                      <Link
                        to={`/resume/${encodeURIComponent(savedResumeId)}`}
                        className='font-semibold underline'
                      >
                        Open saved review
                      </Link>
                    )}
                  </div>
                )}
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
