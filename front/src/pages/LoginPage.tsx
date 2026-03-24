import React, { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { UserRole } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, GraduationCap } from 'lucide-react';

export default function LoginPage() {
  const { login, isLoading } = useAuth();
  const [role, setRole] = useState<UserRole>('admin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const validate = () => {
    const e: typeof errors = {};
    if (!email.includes('@')) e.email = 'Valid email required';
    if (password.length < 4) e.password = 'Min 4 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    await login(email, password, role);
  };

  const roles: { value: UserRole; label: string }[] = [
    { value: 'admin', label: 'Admin' },
    { value: 'staff', label: 'Staff' },
    { value: 'student', label: 'Student' },
  ];

  return (
    <div className="min-h-screen flex">
      {/* Left branding */}
      <div className="hidden lg:flex w-[45%] bg-primary items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary to-primary/80" />
        <div className="relative z-10 text-center px-8">
          <div className="h-16 w-16 rounded-2xl bg-primary-foreground/10 backdrop-blur-sm flex items-center justify-center mx-auto mb-4">
            <GraduationCap className="h-8 w-8 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold text-primary-foreground mb-2">ExamFlow</h1>
          <p className="text-primary-foreground/70 text-sm">Online Exam Result Management</p>
        </div>
        {/* Decorative circles */}
        <div className="absolute -bottom-20 -left-20 h-60 w-60 rounded-full bg-primary-foreground/5" />
        <div className="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-primary-foreground/5" />
      </div>

      {/* Right form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-2 mb-6">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground text-sm font-bold">E</span>
            </div>
            <span className="font-semibold">ExamFlow</span>
          </div>

          <h2 className="text-lg font-semibold mb-1">Sign in</h2>
          <p className="text-xs text-muted-foreground mb-5">Enter your credentials to continue</p>

          {/* Role tabs */}
          <div className="flex gap-1 p-0.5 bg-muted rounded-lg mb-5">
            {roles.map(r => (
              <button
                key={r.value}
                onClick={() => setRole(r.value)}
                className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${
                  role === r.value
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <Label htmlFor="email" className="text-xs">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={e => { setEmail(e.target.value); setErrors(p => ({ ...p, email: undefined })); }}
                placeholder="you@example.com"
                className={`h-9 text-xs mt-1 ${errors.email ? 'border-destructive' : ''}`}
              />
              {errors.email && <p className="text-destructive text-[11px] mt-0.5">{errors.email}</p>}
            </div>

            <div>
              <Label htmlFor="password" className="text-xs">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={e => { setPassword(e.target.value); setErrors(p => ({ ...p, password: undefined })); }}
                placeholder="••••••••"
                className={`h-9 text-xs mt-1 ${errors.password ? 'border-destructive' : ''}`}
              />
              {errors.password && <p className="text-destructive text-[11px] mt-0.5">{errors.password}</p>}
            </div>

            <Button type="submit" className="w-full h-9 text-xs" disabled={isLoading}>
              {isLoading && <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />}
              Sign in
            </Button>
          </form>

          <p className="text-center text-[11px] text-muted-foreground mt-4">
            Demo: use any email/password with role selection
          </p>
        </div>
      </div>
    </div>
  );
}
