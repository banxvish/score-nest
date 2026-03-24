import { useState } from 'react';
import { Search, UserPlus, MoreHorizontal, Mail, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

export default function StudentsPage() {
  const [search, setSearch] = useState('');

  const { data: studentsRes } = useQuery({
    queryKey: ['students'],
    queryFn: () => api.admin.students(),
  });

  const students = studentsRes?.data ?? [];
  
  const filtered = students.filter(
    (s: any) => s.name.toLowerCase().includes(search.toLowerCase()) || s.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4 max-w-6xl">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">Student Management</h1>
        <Button size="sm" className="h-8 text-xs gap-1.5">
          <UserPlus className="h-3.5 w-3.5" /> Add Student
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-8 pl-8 text-xs"
          />
        </div>
      </div>

      <div className="bg-card border rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b bg-muted/30">
              <th className="text-left text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-4 py-2">Name</th>
              <th className="text-left text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-4 py-2">Email</th>
              <th className="text-left text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-4 py-2">Role</th>
              <th className="text-left text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-4 py-2">Joined</th>
              <th className="text-left text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-4 py-2">Status</th>
              <th className="text-right text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((s) => (
              <tr key={s.id} className="data-table-row">
                <td className="px-4 py-2.5 text-xs font-medium">{s.name}</td>
                <td className="px-4 py-2.5 text-xs text-muted-foreground flex items-center gap-1.5">
                  <Mail className="h-3 w-3" /> {s.email}
                </td>
                <td className="px-4 py-2.5 text-xs">
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <Shield className="h-3 w-3" /> {s.role}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-xs text-muted-foreground">{s.joined}</td>
                <td className="px-4 py-2.5">
                  <Badge
                    variant="secondary"
                    className={`text-[10px] px-1.5 py-0 ${
                      s.status === 'active' ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {s.status}
                  </Badge>
                </td>
                <td className="px-4 py-2.5 text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-7 w-7">
                        <MoreHorizontal className="h-3.5 w-3.5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-36">
                      <DropdownMenuItem className="text-xs">Edit Details</DropdownMenuItem>
                      <DropdownMenuItem className="text-xs">Reset Password</DropdownMenuItem>
                      <DropdownMenuItem className="text-xs text-destructive">Deactivate</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="py-8 text-center text-xs text-muted-foreground">
            No students found matching your search.
          </div>
        )}
      </div>
    </div>
  );
}
