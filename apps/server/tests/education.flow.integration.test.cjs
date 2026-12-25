const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

function responseRecorder() {
  return {
    statusCode: 200,
    body: undefined,
    status(code) { this.statusCode = code; return this; },
    json(value) { this.body = value; return this; },
  };
}

function makePdf(text) {
  const escaped = text.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
  const stream = `BT /F1 11 Tf 50 750 Td (${escaped}) Tj ET`;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}\nendstream`,
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (let i = 0; i < objects.length; i += 1) {
    offsets.push(Buffer.byteLength(pdf));
    pdf += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
  }
  const xrefOffset = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets.slice(1)) pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(pdf, "binary");
}

test("education journey: upload PDF, generate quiz, submit answers, and retrieve saved result", async (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "iia-education-flow-"));
  const uploadsDir = path.join(directory, "uploads");
  fs.mkdirSync(uploadsDir, { recursive: true });
  const previous = {
    dataFile: process.env.DATA_FILE,
    uploadsDir: process.env.UPLOADS_DIR,
    apiKey: process.env.GEMINI_API_KEY,
    model: process.env.GEMINI_MODEL,
  };
  process.env.DATA_FILE = path.join(directory, "store.json");
  process.env.UPLOADS_DIR = uploadsDir;
  process.env.GEMINI_API_KEY = "education-flow-test-key";
  process.env.GEMINI_MODEL = "education-flow-test-model";

  const modulePaths = [
    "../dist/data/store.js",
    "../dist/controllers/upload.controller.js",
    "../dist/controllers/quiz.controller.js",
    "../dist/controllers/result.controller.js",
  ].map((item) => require.resolve(item));
  for (const modulePath of modulePaths) delete require.cache[modulePath];

  const previousFetch = global.fetch;
  global.fetch = async (url, options) => {
    assert.match(String(url), /education-flow-test-model:generateContent/);
    assert.equal(options.headers["x-goog-api-key"], "education-flow-test-key");
    const request = JSON.parse(options.body);
    assert.match(request.contents[0].parts[0].text, /SOURCE TEXT START/);
    return {
      ok: true,
      status: 200,
      async json() {
        return { candidates: [{ content: { parts: [{ text: JSON.stringify({
          title: "PDF Learning Check",
          description: "Questions grounded in the uploaded source.",
          questions: [
            { text: "What is the purpose of testing?", options: ["Find defects", "Hide defects", "Skip review", "Avoid records"], correctOptionIndex: 0, explanation: "Testing helps find defects." },
            { text: "What should a good record contain?", options: ["No details", "Evidence", "Only opinions", "Nothing"], correctOptionIndex: 1, explanation: "Records should contain evidence." },
            { text: "When should results be reviewed?", options: ["Never", "Before work", "After completion", "Only yearly"], correctOptionIndex: 2, explanation: "Review results after completion." },
          ],
        }) }] } }] };
      },
    };
  };
  t.after(() => {
    global.fetch = previousFetch;
    for (const modulePath of modulePaths) delete require.cache[modulePath];
    for (const [key, value] of Object.entries({
      DATA_FILE: previous.dataFile,
      UPLOADS_DIR: previous.uploadsDir,
      GEMINI_API_KEY: previous.apiKey,
      GEMINI_MODEL: previous.model,
    })) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    fs.rmSync(directory, { recursive: true, force: true });
  });

  const store = require(modulePaths[0]);
  const { uploadDocument } = require(modulePaths[1]);
  const { generateQuiz, submitQuiz, getQuizById } = require(modulePaths[2]);
  const { getAttemptById } = require(modulePaths[3]);
  const user = store.createUser({ name: "Education Test", email: "education-flow@example.test", password: "test-hash" });

  const sourceText = "Quality assurance requires planned inspection, accurate records, evidence-based review, and corrective action. Testing helps identify defects before work is accepted. Records should preserve objective evidence.";
  const pdf = makePdf(sourceText);
  const filename = "education-source.pdf";
  fs.writeFileSync(path.join(uploadsDir, filename), pdf);
  const uploadResponse = responseRecorder();
  await uploadDocument({
    user: { id: user.id },
    file: { filename, originalname: filename, mimetype: "application/pdf", size: pdf.length },
  }, uploadResponse);
  assert.equal(uploadResponse.statusCode, 201);
  assert.ok(uploadResponse.body.id);
  assert.ok(uploadResponse.body.textCharacters >= 80);
  assert.equal(store.getUploadedDocumentByIdForUser(uploadResponse.body.id, user.id).originalName, filename);

  const generateResponse = responseRecorder();
  await generateQuiz({ user: { id: user.id }, body: { documentId: uploadResponse.body.id, questionCount: 3 } }, generateResponse);
  assert.equal(generateResponse.statusCode, 201);
  const quizId = generateResponse.body.quiz.id;
  assert.equal(generateResponse.body.quiz.questions.length, 3);

  const safeQuizResponse = responseRecorder();
  await getQuizById({ user: { id: user.id }, params: { id: quizId } }, safeQuizResponse);
  assert.equal(safeQuizResponse.statusCode, 200);
  assert.equal(Object.hasOwn(safeQuizResponse.body.questions[0], "correctOptionIndex"), false);

  const submitResponse = responseRecorder();
  await submitQuiz({ user: { id: user.id }, params: { id: quizId }, body: { answers: [0, 1, 2] } }, submitResponse);
  assert.equal(submitResponse.statusCode, 201);
  assert.equal(submitResponse.body.score, 3);
  assert.equal(submitResponse.body.percentage, 100);
  assert.equal(submitResponse.body.passed, true);

  const resultResponse = responseRecorder();
  await getAttemptById({ user: { id: user.id }, params: { attemptId: submitResponse.body.attemptId } }, resultResponse);
  assert.equal(resultResponse.statusCode, 200);
  assert.equal(resultResponse.body.quizId, quizId);
  assert.equal(resultResponse.body.percentage, 100);

  const foreignResultResponse = responseRecorder();
  await getAttemptById({ user: { id: "different-user" }, params: { attemptId: submitResponse.body.attemptId } }, foreignResultResponse);
  assert.equal(foreignResultResponse.statusCode, 404);

  const foreignQuizResponse = responseRecorder();
  await getQuizById({ user: { id: "different-user" }, params: { id: quizId } }, foreignQuizResponse);
  assert.equal(foreignQuizResponse.statusCode, 404);
});
