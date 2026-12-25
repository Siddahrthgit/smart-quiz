import type { Metadata } from 'next';
import LearningGuide from '../../../components/LearningGuide';

export const metadata: Metadata = {
  title: 'Quiz Practice for Exam Preparation: Study and Review Mistakes',
  description: 'Improve exam preparation with focused quiz practice: set a topic, attempt questions from memory, review explanations, track mistakes and revisit weak areas.',
  alternates: { canonical: '/learn/quiz-practice' },
  openGraph: {
    title: 'Quiz Practice for Exam Preparation | Dia4AI',
    description: 'A practical approach to practice quizzes, active recall and reviewing mistakes before an exam.',
    url: 'https://dia4ai.com/learn/quiz-practice',
    type: 'article',
  },
};

export default function QuizPracticeGuide() {
  return <LearningGuide
    eyebrow="EXAM PREPARATION · QUIZ PRACTICE"
    title="How to use quiz practice to prepare for an exam"
    intro="Practice quizzes are most useful when they reveal what you understand and what still needs work. A high score can feel encouraging, but the real value comes from reviewing mistakes, explaining the correct reasoning and returning to weak topics."
    sections={[
      { heading: 'Build practice around the exam syllabus', paragraphs: ['List the subjects and topics that can appear in the exam. Break large topics into smaller sections and give more practice time to areas that are both important and difficult for you.', 'Use your syllabus, class notes and past papers where permitted. Check the exam format and marking rules rather than assuming every practice quiz matches the real assessment.'] },
      { heading: 'Attempt before checking the answer', paragraphs: ['Answer from memory before opening notes or asking for help. If you are unsure, make your best attempt and mark the question for review. This shows what you can retrieve independently.', 'Mix straightforward questions with questions that require application or explanation. For calculation-based subjects, write the steps and units rather than selecting an answer by guesswork.'] },
      { heading: 'Review mistakes in a structured way', paragraphs: ['For every incorrect answer, identify the reason: missing knowledge, misunderstood wording, calculation error, weak recall or time pressure. Then return to the relevant source and write one sentence describing the correction.', 'Reattempt similar questions later. Repeating the exact answer immediately can test short-term memory rather than understanding.'] },
      { heading: 'Create a balanced revision cycle', paragraphs: ['A useful routine alternates between learning, practice and review. Keep sessions short enough to repeat consistently and adjust the plan based on the topics where mistakes continue.'], steps: ['Choose one syllabus topic and review the key concepts.', 'Attempt a short quiz without looking at your notes.', 'Check each answer and explain the reasoning in your own words.', 'Record incorrect or uncertain questions with the reason for the mistake.', 'Return to the source material and practise the weak concept again.', 'Revisit the topic after a gap to check longer-term recall.'] },
      { heading: 'Use scores carefully', paragraphs: ['A quiz score is one signal, not a complete measure of readiness. Check whether the questions cover the syllabus, whether the difficulty is appropriate and whether you can explain the answers without hints.', 'Do not treat AI-generated questions as official exam questions. Confirm important facts, formulas and marking expectations with your teacher, course material or official exam guidance.'] },
    ]}
    takeaway="A practice quiz is not just a test. It is a feedback loop: attempt, review, correct, and return to the topic after a gap."
    cta="Use Dia4AI's current quiz workflow to generate and attempt practice questions, then review your available results in the study dashboard."
  />;
}
