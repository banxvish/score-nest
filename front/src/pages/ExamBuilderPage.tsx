import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, GripVertical, Save, Send, Loader2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { api } from '@/lib/api';
import { useNavigate } from 'react-router-dom';

interface Question {
  id: string;
  text: string;
  options: string[];
  correctIndex: number;
  difficulty: 'easy' | 'medium' | 'hard';
  type: 'mcq' | 'truefalse';
}

const difficultyColors = {
  easy: 'bg-success/10 text-success',
  medium: 'bg-warning/10 text-warning',
  hard: 'bg-destructive/10 text-destructive',
};

export default function ExamBuilderPage() {
  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState('60');
  const [totalMarks, setTotalMarks] = useState('100');
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [questions, setQuestions] = useState<Question[]>([
    { id: '1', text: '', options: ['', '', '', ''], correctIndex: 0, difficulty: 'medium', type: 'mcq' },
  ]);

  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const createMutation = useMutation({
    mutationFn: (data: { title: string; duration: number; totalMarks: number; status: string; questions: unknown[] }) =>
      api.exams.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exams'] });
    },
  });

  const addQuestion = () => {
    setQuestions(prev => [...prev, {
      id: String(Date.now()),
      text: '',
      options: ['', '', '', ''],
      correctIndex: 0,
      difficulty: 'medium',
      type: 'mcq',
    }]);
  };

  const removeQuestion = (id: string) => {
    setQuestions(prev => prev.filter(q => q.id !== id));
  };

  const updateQuestion = (id: string, field: string, value: unknown) => {
    setQuestions(prev => prev.map(q => q.id === id ? { ...q, [field]: value } : q));
  };

  const updateOption = (qId: string, idx: number, value: string) => {
    setQuestions(prev => prev.map(q => {
      if (q.id !== qId) return q;
      const options = [...q.options];
      options[idx] = value;
      return { ...q, options };
    }));
  };

  const handleSave = async (status: 'draft' | 'published' = 'draft') => {
    setSaving(true);
    try {
      const payload = {
        title: title || 'Untitled Exam',
        duration: parseInt(duration) || 60,
        totalMarks: parseInt(totalMarks) || 100,
        status,
        questions: questions.map(q => ({
          text: q.text,
          options: q.options,
          correctIndex: q.correctIndex,
          correct: q.options[q.correctIndex],
          difficulty: q.difficulty,
          type: q.type,
        })),
      };

      await createMutation.mutateAsync(payload);
      setLastSaved(new Date().toLocaleTimeString());

      if (status === 'published') {
        navigate('/exams');
      }
    } catch (err) {
      console.error('Save failed:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl">
      {/* Sticky header */}
      <div className="sticky top-0 z-20 bg-background/95 backdrop-blur-sm border-b -mx-4 px-4 py-2.5 mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">Exam Builder</h1>
          <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
            {lastSaved && <span className="flex items-center gap-0.5"><Check className="h-2.5 w-2.5 text-success" />Saved {lastSaved}</span>}
            {saving && <span className="flex items-center gap-0.5 animate-pulse-subtle"><Loader2 className="h-2.5 w-2.5 animate-spin" />Saving...</span>}
          </div>
        </div>
        <div className="flex gap-1.5">
          <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5" onClick={() => handleSave('draft')} disabled={saving}>
            <Save className="h-3.5 w-3.5" /> Save Draft
          </Button>
          <Button size="sm" className="h-8 text-xs gap-1.5" onClick={() => handleSave('published')} disabled={saving}>
            <Send className="h-3.5 w-3.5" /> Publish
          </Button>
        </div>
      </div>

      {/* Exam meta */}
      <div className="bg-card border rounded-xl p-3 shadow-sm mb-3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <Label className="text-xs">Exam Title</Label>
            <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Mathematics Final Exam" className="h-8 text-xs mt-1" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Duration (min)</Label>
              <Input type="number" value={duration} onChange={e => setDuration(e.target.value)} placeholder="120" className="h-8 text-xs mt-1" />
            </div>
            <div>
              <Label className="text-xs">Total Marks</Label>
              <Input type="number" value={totalMarks} onChange={e => setTotalMarks(e.target.value)} placeholder="100" className="h-8 text-xs mt-1" />
            </div>
          </div>
        </div>
      </div>

      {/* Questions */}
      <div className="space-y-3">
        {questions.map((q, qi) => (
          <div key={q.id} className="bg-card border rounded-xl p-3 shadow-sm animate-fade-in">
            <div className="flex items-start gap-2">
              <button className="mt-1 cursor-grab text-muted-foreground hover:text-foreground">
                <GripVertical className="h-4 w-4" />
              </button>
              <div className="flex-1 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-medium text-muted-foreground">Question {qi + 1}</span>
                  <div className="flex items-center gap-1.5">
                    <Select value={q.difficulty} onValueChange={v => updateQuestion(q.id, 'difficulty', v)}>
                      <SelectTrigger className="h-6 w-20 text-[10px] border-0 bg-transparent p-0">
                        <Badge variant="secondary" className={`text-[10px] px-1.5 py-0 ${difficultyColors[q.difficulty]}`}>
                          <SelectValue />
                        </Badge>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="easy" className="text-xs">Easy</SelectItem>
                        <SelectItem value="medium" className="text-xs">Medium</SelectItem>
                        <SelectItem value="hard" className="text-xs">Hard</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => removeQuestion(q.id)} disabled={questions.length === 1}>
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>

                <Textarea
                  value={q.text}
                  onChange={e => updateQuestion(q.id, 'text', e.target.value)}
                  placeholder="Enter your question..."
                  className="min-h-[60px] text-xs resize-none"
                />

                <div className="grid grid-cols-2 gap-2">
                  {q.options.map((opt, oi) => (
                    <div key={oi} className="flex items-center gap-1.5">
                      <button
                        onClick={() => updateQuestion(q.id, 'correctIndex', oi)}
                        className={`h-5 w-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                          q.correctIndex === oi
                            ? 'border-success bg-success'
                            : 'border-border hover:border-muted-foreground'
                        }`}
                      >
                        {q.correctIndex === oi && <Check className="h-3 w-3 text-success-foreground" />}
                      </button>
                      <Input
                        value={opt}
                        onChange={e => updateOption(q.id, oi, e.target.value)}
                        placeholder={`Option ${String.fromCharCode(65 + oi)}`}
                        className="h-7 text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Button variant="outline" className="w-full mt-3 h-9 text-xs gap-1.5 border-dashed" onClick={addQuestion}>
        <Plus className="h-3.5 w-3.5" /> Add Question
      </Button>
    </div>
  );
}
