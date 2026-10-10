'use client';

import { ChangeEvent, DragEvent, FormEvent, useEffect, useMemo, useRef, useState } from 'react';

const suggestions = [
  'Ask anything…',
  'Explain a difficult topic in simple words…',
  'Upload a PDF and ask me about it…',
  'Make notes from my study material…',
  'Generate exam questions from my PDF…',
  'Find the most repeated questions…',
  'Help me understand this concept…',
  'Identify my weak topics and help me improve…',
  'Summarize or translate this document…',
  'Help me solve a problem or debug code…',
];

type UploadedDocument = {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  uploadedAt: string;
  textCharacters?: number;
  textTruncated?: boolean;
};

export default function HomePage() {
  const [currentSuggestion, setCurrentSuggestion] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');
  const [document, setDocument] = useState<UploadedDocument | null>(null);
  const [chatMessage, setChatMessage] = useState('');
  const [chatAnswer, setChatAnswer] = useState('');
  const [isChatting, setIsChatting] = useState(false);
  const [chatError, setChatError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const prefersReducedMotion = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) return;

    const timer = window.setInterval(() => {
      setCurrentSuggestion((previous) => (previous + 1) % suggestions.length);
    }, 3200);

    return () => window.clearInterval(timer);
  }, [prefersReducedMotion]);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Please upload a valid PDF file.');
      return;
    }

    setIsUploading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/uploads', {
        method: 'POST',
        body: formData,
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(payload.message || 'Upload failed. Please try again.');
      }

      setDocument(payload as UploadedDocument);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Upload failed. Please try again.');
      setDocument(null);
    } finally {
      setIsUploading(false);
    }
  };

  const handleChatSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const message = chatMessage.trim();
    if (!message || isChatting) return;

    setIsChatting(true);
    setChatError('');
    setChatAnswer('');
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ message, ...(document ? { documentId: document.id } : {}) }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.message || 'IIA could not answer right now.');
      setChatAnswer(typeof payload.answer === 'string' ? payload.answer : 'IIA returned an empty response.');
    } catch (chatFailure) {
      setChatError(chatFailure instanceof Error ? chatFailure.message : 'IIA could not answer right now.');
    } finally {
      setIsChatting(false);
    }
  };

  const handleInputChange = async (event: ChangeEvent<HTMLInputElement>) => {
    await handleFile(event.target.files?.[0]);
    event.target.value = '';
  };

  const onDrop = async (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    await handleFile(event.dataTransfer.files?.[0]);
  };

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const uploadLabel = isUploading ? 'Uploading your PDF…' : 'Upload PDF';

  return (
    <main className="iia-page">
      <div className="iia-background" aria-hidden="true" />

      <section className="iia-hero" aria-label="Integrated Intelligence Agent home screen">
        <p className="iia-kicker">IIA study workspace</p>
        <h1>Study smarter with your own material.</h1>
        <p className="iia-subtitle">
          Upload a PDF, review the document details, and continue into the study workflow already supported by the app.
        </p>

        <div
          className={`iia-composer ${isDragging ? 'is-dragging' : ''}`}
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={onDrop}
          role="button"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          aria-label="Upload a PDF document"
        >
          <div className="iia-suggestion-shell" aria-live="polite" aria-atomic="true">
            <span className="iia-suggestion-label">Try:</span>
            <span
              className={`iia-suggestion ${prefersReducedMotion ? 'no-animation' : ''}`}
              key={currentSuggestion}
            >
              {suggestions[currentSuggestion]}
            </span>
          </div>
        </div>

        <div className="iia-upload-wrap">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,.pdf"
            onChange={handleInputChange}
            className="iia-file-input"
            aria-label="Choose a PDF to upload"
          />

          <button
            type="button"
            className="iia-upload-button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
          >
            {uploadLabel}
          </button>
        </div>

        {error ? (
          <p className="iia-status iia-status-error" role="alert">
            {error}
          </p>
        ) : (
          <p className="iia-status" aria-live="polite">
            {isUploading ? 'Preparing your document…' : 'PDFs up to 10 MB are supported.'}
          </p>
        )}

        <section className="iia-chat-panel" aria-labelledby="iia-chat-heading">
          <h2 id="iia-chat-heading">Chat with IIA</h2>
          <p>Ask a question or get help planning your next task. When a PDF is uploaded, IIA can use its extracted text as context. Web research is not connected yet.</p>
          <form onSubmit={handleChatSubmit}>
            <label htmlFor="iia-chat-message">Your message</label>
            <textarea
              id="iia-chat-message"
              value={chatMessage}
              onChange={(event) => setChatMessage(event.target.value)}
              maxLength={8000}
              rows={3}
              placeholder={document ? `Ask a question about ${document.originalName}…` : suggestions[currentSuggestion]}
              required
            />
            {document ? (
              <div className="iia-chat-file" role="status">
                <span aria-hidden="true">📄</span>
                <span className="iia-chat-file-name">{document.originalName}</span>
                <button
                  type="button"
                  className="iia-remove-file"
                  onClick={() => setDocument(null)}
                  aria-label="Remove uploaded PDF from chat"
                >
                  Remove
                </button>
              </div>
            ) : null}
            <div className="iia-chat-input-actions">
              <button
                type="button"
                className="iia-chat-upload-button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading || isChatting}
                aria-label="Upload a PDF to ask IIA about it"
              >
                {isUploading ? 'Uploading PDF…' : '＋ Upload PDF'}
              </button>
              <button type="submit" className="iia-upload-button iia-send-button" disabled={isChatting || isUploading || !chatMessage.trim()}>
                {isChatting ? 'IIA is thinking…' : 'Send to IIA'}
              </button>
            </div>
            {isUploading ? <p className="iia-status" role="status">Uploading and extracting PDF text…</p> : null}
          </form>
          {chatError ? <p className="iia-status iia-status-error" role="alert">{chatError}</p> : null}
          {chatAnswer ? <div className="iia-document-card iia-chat-answer" aria-live="polite"><h3>IIA's response</h3><p>{chatAnswer}</p></div> : null}
        </section>

        {document ? (
          <div className="iia-document-card" aria-live="polite">
            <div className="iia-file-pill">PDF uploaded</div>
            <h2>{document.originalName}</h2>
            <dl className="iia-doc-metadata">
              <div>
                <dt>File name</dt>
                <dd>{document.originalName}</dd>
              </div>
              <div>
                <dt>Type</dt>
                <dd>{document.mimeType}</dd>
              </div>
              <div>
                <dt>Size</dt>
                <dd>{formatBytes(document.size)}</dd>
              </div>
              <div>
                <dt>Extracted text</dt>
                <dd>{typeof document.textCharacters === 'number' ? `${document.textCharacters.toLocaleString()} characters${document.textTruncated ? ' (truncated)' : ''}` : 'Not available'}</dd>
              </div>
              <div>
                <dt>Upload date</dt>
                <dd>{new Date(document.uploadedAt).toLocaleString()}</dd>
              </div>
            </dl>
          </div>
        ) : null}

        {document ? (
          <div className="iia-action-row" aria-label="Study actions">
            <a href="/dashboard" className="iia-link-button primary">
              Open dashboard
            </a>
            <a href="/quiz/quiz_1" className="iia-link-button secondary">
              Start quiz
            </a>
          </div>
        ) : (
          <div className="iia-action-row" aria-label="Study actions preview">
            <a href="/dashboard" className="iia-link-button primary">
              Open dashboard
            </a>
            <a href="/quiz/quiz_1" className="iia-link-button secondary">
              Start sample quiz
            </a>
          </div>
        )}
      </section>
    </main>
  );
}
