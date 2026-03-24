import {
  LayoutDashboard, FileText, Users, BarChart3, Settings, ClipboardList,
  GraduationCap, PenTool, Trophy, User
} from 'lucide-react';
import { NavLink } from '@/components/NavLink';
import { useAuth } from '@/lib/auth-context';
import { UserRole } from '@/lib/types';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';

interface NavItem {
  title: string;
  url: string;
  icon: React.ElementType;
  roles: UserRole[];
}

const navItems: NavItem[] = [
  { title: 'Dashboard', url: '/', icon: LayoutDashboard, roles: ['admin', 'staff', 'student'] },
  { title: 'Exams', url: '/exams', icon: FileText, roles: ['admin', 'staff'] },
  { title: 'Exam Builder', url: '/exam-builder', icon: PenTool, roles: ['admin', 'staff'] },
  { title: 'Students', url: '/students', icon: Users, roles: ['admin', 'staff'] },
  { title: 'Results', url: '/results', icon: Trophy, roles: ['admin', 'staff', 'student'] },
  { title: 'Reports', url: '/reports', icon: BarChart3, roles: ['admin'] },
  { title: 'My Exams', url: '/my-exams', icon: ClipboardList, roles: ['student'] },
  { title: 'My Results', url: '/my-results', icon: GraduationCap, roles: ['student'] },
  { title: 'My Profile', url: '/student', icon: User, roles: ['student'] },
  { title: 'Settings', url: '/settings', icon: Settings, roles: ['admin', 'staff', 'student'] },
];

export function AppSidebar() {
  const { user } = useAuth();
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';

  const filtered = navItems.filter(item =>
    user ? item.roles.includes(user.role) : false
  );

  return (
    <Sidebar collapsible="icon" className="border-r">
      <SidebarContent className="pt-2">
        <SidebarGroup>
          {!collapsed && <SidebarGroupLabel className="text-[10px] uppercase tracking-wider text-muted-foreground/70 px-3 mb-1">Navigation</SidebarGroupLabel>}
          <SidebarGroupContent>
            <SidebarMenu>
              {filtered.map(item => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end={item.url === '/'}
                      className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
                      activeClassName="bg-primary/10 text-primary font-semibold"
                    >
                      <item.icon className="h-4 w-4 shrink-0" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
