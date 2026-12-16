import { useState, type FormEvent } from 'react';
import { ArrowUpRight, BrainCircuit, LoaderCircle, Send } from 'lucide-react';
import { askTaskAssistant, type TaskAssistantReply } from '../api/cxoaApi';
import './AssistantPage.css';

type AssistantPageProps = {
  onNavigate: (id: string) => void;
};

type Turn = {
  question: string;
  reply: TaskAssistantReply;
};

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'The assistant request failed.';
}

export default function AssistantPage({ onNavigate }: AssistantPageProps) {
  const [question, setQuestion] = useState('');
  const [conversationId, setConversationId] = useState<string>();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function submitQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedQuestion = question.trim();
    if (!trimmedQuestion || loading) return;

    setLoading(true);
    setError('');
    try {
      const response = await askTaskAssistant(trimmedQuestion, conversationId);
      setTurns(current => [...current, {
        question: trimmedQuestion,
        reply: response.data,
      }]);
      setConversationId(response.data.conversationId);
      setQuestion('');
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="assistant-workspace" aria-label="Task assistant">
      <header className="assistant-intro">
        <div className="assistant-icon"><BrainCircuit size={25} /></div>
        <div>
          <h2>Find the Task signal.</h2>
          <p>
            Ask a read-only question about Task status, priority, owner, or due
            dates. Answers include evidence from matching database records.
          </p>
        </div>
      </header>

      {turns.length === 0 ? (
        <div className="assistant-empty">
          <strong>Try a supported question</strong>
          <p>“Which Tasks are blocked?”</p>
          <p>“Show high-priority Tasks owned by Alex.”</p>
          <p>“What is due between January 1 and January 31, 2027?”</p>
        </div>
      ) : (
        <div className="assistant-turns" aria-live="polite">
          {turns.map((turn, index) => (
            <article className="assistant-turn" key={`${index}-${turn.question}`}>
              <p className="assistant-question">{turn.question}</p>
              <div className="assistant-answer">
                <p>{turn.reply.answer}</p>
                {turn.reply.truncated && (
                  <p className="assistant-limitation">
                    Showing a limited result set; {turn.reply.totalMatched} Tasks
                    matched.
                  </p>
                )}
                {turn.reply.status === 'no_results' && (
                  <p className="assistant-empty-result">No matching Tasks were found.</p>
                )}
                {turn.reply.sources.length > 0 && (
                  <div className="assistant-sources">
                    <h3>Evidence</h3>
                    {turn.reply.sources.map(source => (
                      <article className="assistant-source" key={source.id}>
                        <div className="assistant-source-heading">
                          <div>
                            <strong>{source.title}</strong>
                            <small>Task · {source.id}</small>
                          </div>
                          <button
                            type="button"
                            className="assistant-source-link"
                            onClick={() => onNavigate('tasks')}
                          >
                            Open Tasks <ArrowUpRight size={14} />
                          </button>
                        </div>
                        <dl>
                          {Object.entries(source.fields).map(([field, value]) => (
                            <div key={field}>
                              <dt>{field}</dt>
                              <dd>{value}</dd>
                            </div>
                          ))}
                        </dl>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {error && <div className="assistant-error" role="alert">{error}</div>}

      <form className="assistant-composer" onSubmit={submitQuestion}>
        <label htmlFor="assistant-question">Ask about Tasks</label>
        <textarea
          id="assistant-question"
          value={question}
          maxLength={1000}
          onChange={event => setQuestion(event.target.value)}
          placeholder="e.g. Which Tasks are blocked?"
          rows={3}
          required
        />
        <div className="assistant-composer-footer">
          <small>{question.length}/1000 · Task data only</small>
          <button type="submit" className="primary-btn" disabled={loading || !question.trim()}>
            {loading ? <LoaderCircle className="assistant-spinner" size={16} /> : <Send size={15} />}
            {loading ? 'Searching...' : 'Ask assistant'}
          </button>
        </div>
      </form>
    </section>
  );
}
