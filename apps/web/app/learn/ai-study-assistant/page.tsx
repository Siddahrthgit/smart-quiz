import type { Metadata } from 'next';
import LearningGuide from '../../../components/LearningGuide';

export const metadata: Metadata = {
  title: 'AI Study Assistant: A Practical Guide to Studying Better',
  description: 'Learn how to use an AI study assistant responsibly: ask focused questions, explain difficult concepts, check answers against course material and practise active recall.',
  alternates: { canonical: '/learn/ai-study-assistant' },
  openGraph: {
    title: 'AI Study Assistant: A Practical Guide | Dia4AI',
    description: 'A practical method for using AI to understand lessons, check explanations and strengthen active recall.',
    url: 'https://dia4ai.com/learn/ai-study-assistant',
    type: 'article',
  },
};

export default function AIStudyAssistantGuide() {
  return <LearningGuide
    eyebrow="STUDY SKILLS · AI STUDY ASSISTANT"
    title="How to use an AI study assistant without becoming dependent on it"
    intro="An AI study assistant can help explain unfamiliar ideas, turn confusing passages into clearer language and generate practice questions. The strongest results come when you use it to test your understanding—not to replace the effort of learning."
    sections={[
      { heading: 'Start with a specific learning goal', paragraphs: ['A broad request such as “teach me science” is difficult to act on. Choose one topic, one chapter or one question you cannot yet explain. Tell the assistant your level and what you need to understand by the end of the session.', 'A useful prompt names the topic, the context and the desired explanation. For example: “Explain the difference between stress and strain for a first-year engineering student, then give me one worked example.”'] },
      { heading: 'Ask for explanations, not just answers', paragraphs: ['When an answer looks unfamiliar, ask for the reasoning in smaller steps. Request a definition, a simple example, a worked example and then a short check question. If the topic involves a formula, ask what each variable means and which units should be used.', 'For technical, scientific or academic work, compare the explanation with your textbook, lecturer notes and required standards. AI responses can be incomplete or incorrect, so treat them as a learning aid rather than an authority.'] },
      { heading: 'Use active recall to check what you remember', paragraphs: ['After reading an explanation, close the source and try to describe the idea in your own words. Then ask for a few practice questions without showing the answers immediately. Attempt each question before checking the explanation.', 'Keep a short list of mistakes. A mistake log is more useful than rereading material you already understand because it shows which concepts need another attempt.'] },
      { heading: 'A repeatable 25-minute study session', paragraphs: ['A short routine makes it easier to begin and gives the session a clear finish. Adjust the time to your subject and attention span.'], steps: ['Choose one learning objective and collect the relevant notes or PDF.', 'Spend 8 minutes reading and asking focused questions about difficult sections.', 'Spend 7 minutes explaining the key ideas from memory without looking.', 'Spend 7 minutes answering practice questions.', 'Use the final 3 minutes to record mistakes and choose the next topic.'] },
      { heading: 'Protect academic integrity and personal information', paragraphs: ['Use AI to understand concepts, plan revision and practise. Follow your institution’s rules for permitted AI assistance, citations and submitted work. Do not submit generated work as your own when that is prohibited.', 'Do not upload passwords, identity documents, private student records or confidential workplace files. Check the privacy terms of any service before sharing sensitive material.'] },
    ]}
    takeaway="Use AI to make difficult ideas easier to investigate, then prove your understanding by explaining the topic and answering questions yourself."
    cta="Bring a topic or study document into the learning workspace, ask focused questions and continue with quiz practice where it helps."
  />;
}
