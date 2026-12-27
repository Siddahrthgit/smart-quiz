const test = require("node:test");
const assert = require("node:assert/strict");
const repository = require("../dist/data/d1.runtime.js");

class MemoryD1Statement {
  constructor(db, sql) { this.db = db; this.sql = sql; this.values = []; }
  bind(...values) { this.values = values; return this; }
  async first() { return this.db.execute(this.sql, this.values, "first"); }
  async all() { return { success: true, results: this.db.execute(this.sql, this.values, "all") }; }
  async run() { this.db.execute(this.sql, this.values, "run"); return { success: true }; }
}
class MemoryD1 {
  constructor() { this.users = []; this.workspaces = []; this.memberships = []; this.quizzes = []; this.attempts = []; }
  prepare(sql) { return new MemoryD1Statement(this, sql); }
  async batch(statements) {
    // D1 batch is atomic; validate all expected operations before applying.
    const snapshot = structuredClone({ users:this.users, workspaces:this.workspaces, memberships:this.memberships, quizzes:this.quizzes, attempts:this.attempts });
    try { for (const statement of statements) this.execute(statement.sql, statement.values, "run"); }
    catch (error) { Object.assign(this, snapshot); throw error; }
    return statements.map(() => ({ success:true }));
  }
  execute(sql, v, mode) {
    if (sql.includes("INSERT INTO users")) {
      if (this.users.some(x => x.id===v[0] || x.email===v[2])) throw new Error("UNIQUE constraint failed");
      this.users.push({id:v[0],name:v[1],email:v[2],password:v[3],createdAt:v[4]}); return null;
    }
    if (sql.includes("INSERT INTO workspaces")) { this.workspaces.push({id:v[0],createdAt:v[1]}); return null; }
    if (sql.includes("INSERT INTO workspace_memberships")) {
      this.memberships.push({id:v[0],userId:v[1],workspaceId:v[2],role:v[3],createdAt:v[4]}); return null;
    }
    if (sql.includes("SELECT id,name,email,password,created_at")) {
      return this.users.find(x=>x.email.toLowerCase()===String(v[0]).toLowerCase()) || null;
    }
    if (sql.includes("INSERT INTO quizzes")) {
      this.quizzes.push({id:v[0],title:v[1],description:v[2],questionsJson:v[3],ownerUserId:v[4],sourceDocumentId:v[5],createdAt:v[6]}); return null;
    }
    if (sql.includes("SELECT id FROM quizzes WHERE")) {
      const row=this.quizzes.find(x=>x.id===v[0] && (x.ownerUserId===v[1] || x.ownerUserId===null));
      return row ? {id:row.id} : null;
    }
    if (sql.includes("FROM quizzes q")) {
      const row=this.quizzes.find(x=>x.id===v[0] && (x.ownerUserId===v[1] || x.ownerUserId===null));
      return row || null;
    }
    if (sql.includes("FROM quizzes")) {
      return this.quizzes.filter(x=>x.ownerUserId===v[0] || x.ownerUserId===null);
    }
    if (sql.includes("INSERT INTO attempts")) {
      this.attempts.push({id:v[0],userId:v[1],quizId:v[2],score:v[3],totalQuestions:v[4],percentage:v[5],passed:v[6],createdAt:v[7]}); return null;
    }
    throw new Error("Unexpected SQL in D1 test double: " + sql);
  }
}

test("D1 learning repository creates identities and enforces quiz ownership", async () => {
  const db = new MemoryD1();
  const created = await repository.createD1User(db, {
    id:"user-a", name:" Learner A ", email:" LEARNER@EXAMPLE.TEST ",
    passwordHash:"test-hash", createdAt:"2026-12-28T00:00:00.000Z", membershipId:"membership-a",
  });
  assert.equal(created.name, "Learner A");
  assert.equal(created.email, "learner@example.test");
  assert.equal(db.workspaces[0].id, "user-a");
  assert.equal(db.memberships[0].role, "owner");
  assert.equal((await repository.findD1UserByEmail(db, "LEARNER@example.test")).id, "user-a");

  await assert.rejects(repository.createD1User(db, {
    id:"user-b", name:"Learner B", email:"learner@example.test", passwordHash:"hash",
    createdAt:"2026-12-28T00:00:00.000Z", membershipId:"membership-b",
  }), /UNIQUE constraint/);
  assert.equal(db.users.length, 1, "failed batched identity creation must not leave a partial user");

  const quiz = await repository.createD1QuizForUser(db, {
    id:"quiz-a", userId:"user-a", title:"Foundations", description:"Intro",
    questions:[{id:"q1",text:"What is a pile?"}], createdAt:"2026-12-28T00:01:00.000Z",
  });
  assert.equal(quiz.questions.length, 1);
  assert.equal((await repository.getD1QuizForUser(db, "quiz-a", "user-a")).id, "quiz-a");
  assert.equal(await repository.getD1QuizForUser(db, "quiz-a", "user-b"), undefined);
  assert.deepEqual((await repository.listD1QuizzesForUser(db, "user-b")), []);

  await assert.rejects(repository.createD1AttemptForUser(db, {
    id:"attempt-forbidden", userId:"user-b", quizId:"quiz-a", score:1,
    totalQuestions:1, percentage:100, passed:true, createdAt:"2026-12-28T00:02:00.000Z",
  }), /access denied/);
  assert.equal(db.attempts.length, 0, "a different user cannot submit an attempt on a private quiz");

  const attempt = await repository.createD1AttemptForUser(db, {
    id:"attempt-a", userId:"user-a", quizId:"quiz-a", score:1,
    totalQuestions:1, percentage:100, passed:true, createdAt:"2026-12-28T00:03:00.000Z",
  });
  assert.equal(attempt.passed, true);
  assert.equal(db.attempts[0].passed, 1);
});
