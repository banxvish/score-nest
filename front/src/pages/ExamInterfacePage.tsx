import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Circle, Flag, Loader2 } from 'lucide-react';
import { api } from '@/lib/api';



export default function ExamInterfacePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [flagged, setFlagged] = useState<Set<number>>(new Set());
  const [timeLeft] = useState(3542);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<{ score: number; passed: boolean; answerReview: { q: string; selected: string; correct: string; isCorrect: boolean }[] } | null>(null);

  const { data: examRes } = useQuery({
    queryKey: ['exam', id],
    queryFn: () => api.exams.get(id || '1'),
    enabled: !!id,
  });

  const submitMutation = useMutation({
    mutationFn: (payload: { answers: Record<string, string> }) =>
      api.exams.submit(id || '1', payload.answers),
    onSuccess: (res) => {
      setSubmitted(true);
      setResult(res.data);
    },
  });

  const exam = examRes?.data;
  const questions = exam?.questions ?? [];

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  const progress = questions.length ? Math.round((Object.keys(answers).length / questions.length) * 100) : 0;
  const q = questions[current];

  const handleSubmit = () => {
    // Convert index-based answers to option text
    const answerMap: Record<string, string> = {};
    for (const [qIdx, optIdx] of Object.entries(answers)) {
      const question = questions[parseInt(qIdx)];
      if (question) {
        answerMap[String(question.id)] = question.options[optIdx];
      }
    }
    submitMutation.mutate({ answers: answerMap });
  };

  if (submitted && result) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <div className="bg-card border rounded-2xl p-6 shadow-lg max-w-md w-full text-center space-y-4">
          <div className={`h-16 w-16 rounded-full mx-auto flex items-center justify-center ${result.passed ? 'bg-success/10' : 'bg-destructive/10'}`}>
            <span className="text-2xl">{result.passed ? '🎉' : '😔'}</span>
          </div>
          <h2 className="text-lg font-semibold">{result.passed ? 'Congratulations!' : 'Keep Trying!'}</h2>
          <p className="text-3xl font-bold">{result.score}%</p>
          <Badge className={result.passed ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'}>
            {result.passed ? 'PASSED' : 'FAILED'}
          </Badge>
          <div className="pt-4 space-y-2">
            {result.answerReview?.map((a, i) => (
              <div key={i} className="flex items-center gap-2 text-left text-xs p-2 rounded-lg bg-muted/30">
                <span className={`shrink-0 ${a.isCorrect ? 'text-success' : 'text-destructive'}`}>
                  {a.isCorrect ? '✓' : '✗'}
                </span>
                <div className="min-w-0">
                  <p className="font-medium truncate">{a.q}</p>
                  <p className="text-muted-foreground">Your answer: {a.selected}</p>
                  {!a.isCorrect && <p className="text-success">Correct: {a.correct}</p>}
                </div>
              </div>
            ))}
          </div>
          <Button onClick={() => navigate('/')} className="w-full mt-4">
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Sticky top bar */}
      <div className="h-11 border-b bg-card/90 backdrop-blur-sm flex items-center px-4 justify-between sticky top-0 z-30">
        <span className="text-xs font-semibold">{exam?.title || 'Exam'}</span>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <div className="h-1.5 w-24 bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${progress}%` }} />
            </div>
            <span className="text-[10px] text-muted-foreground">{progress}%</span>
          </div>
          <Badge variant="outline" className="text-xs font-mono">{formatTime(timeLeft)}</Badge>
          <Button
            size="sm" className="h-7 text-[11px]"
            onClick={handleSubmit}
            disabled={submitMutation.isPending}
          >
            {submitMutation.isPending && <Loader2 className="h-3 w-3 animate-spin mr-1" />}
            Submit
          </Button>
        </div>
      </div>

      <div className="flex-1 flex">
        {/* Question navigator */}
        <div className="w-48 border-r bg-card p-3 hidden md:block">
          <p className="text-[10px] uppercase text-muted-foreground font-medium mb-2">Questions</p>
          <div className="grid grid-cols-5 gap-1.5">
            {questions.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={`h-7 w-7 rounded-md text-[10px] font-medium transition-colors flex items-center justify-center ${
                  i === current
                    ? 'bg-primary text-primary-foreground'
                    : answers[i] !== undefined
                    ? 'bg-success/15 text-success border border-success/30'
                    : flagged.has(i)
                    ? 'bg-warning/15 text-warning border border-warning/30'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <div className="mt-3 space-y-1 text-[10px] text-muted-foreground">
            <div className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-success/15 border border-success/30" /> Answered</div>
            <div className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-muted" /> Unanswered</div>
            <div className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-warning/15 border border-warning/30" /> Flagged</div>
            <div className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-primary" /> Current</div>
          </div>
        </div>

        {/* Main question area */}
        <div className="flex-1 p-6 max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] uppercase text-muted-foreground font-medium">Question {current + 1} of {questions.length}</span>
            <Button
              variant="ghost"
              size="sm"
              className={`h-7 text-[11px] gap-1 ${flagged.has(current) ? 'text-warning' : ''}`}
              onClick={() => setFlagged(prev => {
                const next = new Set(prev);
                next.has(current) ? next.delete(current) : next.add(current);
                return next;
              })}
            >
              <Flag className="h-3 w-3" /> {flagged.has(current) ? 'Flagged' : 'Flag'}
            </Button>
          </div>

          <h2 className="text-sm font-semibold mb-4">{q?.text || 'Loading question...'}</h2>

          <div className="space-y-2">
            {q?.options?.map((opt: string, oi: number) => (
              <button
                key={oi}
                onClick={() => setAnswers(prev => ({ ...prev, [current]: oi }))}
                className={`w-full flex items-center gap-3 p-3 rounded-xl border text-xs text-left transition-all ${
                  answers[current] === oi
                    ? 'border-primary bg-primary/5 ring-1 ring-primary/20'
                    : 'border-border hover:border-muted-foreground/40 hover:bg-muted/30'
                }`}
              >
                {answers[current] === oi ? (
                  <CheckCircle className="h-4 w-4 text-primary shrink-0" />
                ) : (
                  <Circle className="h-4 w-4 text-muted-foreground/40 shrink-0" />
                )}
                <span className="font-medium text-muted-foreground mr-2">{String.fromCharCode(65 + oi)}.</span>
                {opt}
              </button>
            ))}
          </div>

          <div className="flex justify-between mt-6">
            <Button variant="outline" size="sm" className="h-8 text-xs" disabled={current === 0} onClick={() => setCurrent(c => c - 1)}>
              Previous
            </Button>
            <Button variant="outline" size="sm" className="h-8 text-xs" disabled={current === questions.length - 1} onClick={() => setCurrent(c => c + 1)}>
              Next
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
