import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Filter, Plus, MoreHorizontal, Edit, Trash2, Eye, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Exam } from '@/lib/types';
import { api } from '@/lib/api';
import { useNavigate } from 'react-router-dom';

const statusColors: Record<Exam['status'], string> = {
  draft: 'bg-muted text-muted-foreground',
  published: 'bg-primary/10 text-primary',
  active: 'bg-success/10 text-success',
  completed: 'bg-accent text-accent-foreground',
};



export default function ExamManagementPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { data: examRes } = useQuery({
    queryKey: ['exams'],
    queryFn: () => api.exams.list(),
    staleTime: 15000,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.exams.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exams'] });
      setSelected(new Set());
    },
  });

  const exams: Exam[] = (examRes?.data as Exam[]) ?? [];

  const filtered = exams.filter(e => {
    if (search && !e.title.toLowerCase().includes(search.toLowerCase())) return false;
    if (statusFilter !== 'all' && e.status !== statusFilter) return false;
    return true;
  });

  const toggleSelect = (id: string) => {
    setSelected(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selected.size === filtered.length) setSelected(new Set());
    else setSelected(new Set(filtered.map(e => e.id)));
  };

  const handleDeleteSelected = () => {
    selected.forEach(id => deleteMutation.mutate(id));
  };

  return (
    <div className="space-y-3 max-w-6xl">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">Exam Management</h1>
        <Button size="sm" className="h-8 text-xs gap-1.5" onClick={() => navigate('/exam-builder')}>
          <Plus className="h-3.5 w-3.5" /> New Exam
        </Button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            placeholder="Search exams..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="h-8 pl-8 text-xs"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="h-8 w-32 text-xs">
            <Filter className="h-3 w-3 mr-1" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all" className="text-xs">All Status</SelectItem>
            <SelectItem value="draft" className="text-xs">Draft</SelectItem>
            <SelectItem value="published" className="text-xs">Published</SelectItem>
            <SelectItem value="active" className="text-xs">Active</SelectItem>
            <SelectItem value="completed" className="text-xs">Completed</SelectItem>
          </SelectContent>
        </Select>
        {selected.size > 0 && (
          <Button variant="destructive" size="sm" className="h-8 text-xs gap-1.5" onClick={handleDeleteSelected}>
            <Trash2 className="h-3.5 w-3.5" /> Delete ({selected.size})
          </Button>
        )}
      </div>

      {/* Table */}
      <div className="bg-card border rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-muted/30">
                <th className="px-3 py-2 w-8">
                  <Checkbox
                    checked={selected.size === filtered.length && filtered.length > 0}
                    onCheckedChange={toggleAll}
                    className="h-3.5 w-3.5"
                  />
                </th>
                <th className="text-left text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-3 py-2">Title</th>
                <th className="text-left text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-3 py-2">Date</th>
                <th className="text-left text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-3 py-2">Duration</th>
                <th className="text-left text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-3 py-2">Questions</th>
                <th className="text-left text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-3 py-2">Status</th>
                <th className="text-right text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-3 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(exam => (
                <tr key={exam.id} className="data-table-row">
                  <td className="px-3 py-2">
                    <Checkbox
                      checked={selected.has(exam.id)}
                      onCheckedChange={() => toggleSelect(exam.id)}
                      className="h-3.5 w-3.5"
                    />
                  </td>
                  <td className="px-3 py-2 text-xs font-medium">{exam.title}</td>
                  <td className="px-3 py-2 text-xs text-muted-foreground">{exam.date}</td>
                  <td className="px-3 py-2 text-xs text-muted-foreground">{exam.duration}m</td>
                  <td className="px-3 py-2 text-xs text-muted-foreground">{exam.totalQuestions}</td>
                  <td className="px-3 py-2">
                    <Badge variant="secondary" className={`text-[10px] px-1.5 py-0 ${statusColors[exam.status]}`}>
                      {exam.status}
                    </Badge>
                  </td>
                  <td className="px-3 py-2 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-7 w-7">
                          <MoreHorizontal className="h-3.5 w-3.5" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-36">
                        <DropdownMenuItem className="text-xs"><Eye className="h-3 w-3 mr-2" />View</DropdownMenuItem>
                        <DropdownMenuItem className="text-xs"><Edit className="h-3 w-3 mr-2" />Edit</DropdownMenuItem>
                        <DropdownMenuItem className="text-xs text-destructive" onClick={() => deleteMutation.mutate(exam.id)}>
                          <Trash2 className="h-3 w-3 mr-2" />Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* Pagination */}
        <div className="flex items-center justify-between px-3 py-2 border-t bg-muted/20">
          <span className="text-[10px] text-muted-foreground">{filtered.length} results</span>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-7 w-7" disabled>
              <ChevronLeft className="h-3.5 w-3.5" />
            </Button>
            <span className="text-xs px-2">1 / 1</span>
            <Button variant="ghost" size="icon" className="h-7 w-7" disabled>
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
