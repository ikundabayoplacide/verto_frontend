import type { ReactNode } from 'react';
import { FiArrowRight, FiBriefcase, FiCalendar, FiEdit3, FiImage, FiMail, FiMessageSquare, FiPlus, FiUsers } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { useGetContactsQuery, useGetMediaQuery, useGetPartnersQuery, useGetServicesQuery, useGetTeamQuery, useGetTestimonialsQuery } from '../../app/api';
import { selectCurrentUser, selectIsAdmin } from '../../app/authSlice';
import { useAppSelector } from '../../app/hooks';
import { Spinner } from '../../components/ui/Spinner';

function Panel({ title, description, path, children }: { title: string; description: string; path: string; children: ReactNode }) {
  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-secondary-100 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-4 border-b border-secondary-100 px-5 py-5 sm:px-6">
        <div><h2 className="text-sm font-bold text-secondary-800">{title}</h2><p className="mt-1 text-xs leading-5 text-secondary-500">{description}</p></div>
        <Link to={path} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold text-accent-700 hover:bg-accent-50">View all <FiArrowRight aria-hidden="true" /></Link>
      </div>
      {children}
    </section>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return <p className="px-6 py-12 text-center text-sm text-secondary-500">{children}</p>;
}

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
}

export default function DashboardHome() {
  const isAdmin = useAppSelector(selectIsAdmin);
  const user = useAppSelector(selectCurrentUser);
  const servicesQuery = useGetServicesQuery();
  const teamQuery = useGetTeamQuery();
  const contactsQuery = useGetContactsQuery(undefined, { skip: !isAdmin });
  const mediaQuery = useGetMediaQuery();
  const partnersQuery = useGetPartnersQuery();
  const testimonialsQuery = useGetTestimonialsQuery();
  const services = servicesQuery.data ?? [];
  const team = teamQuery.data ?? [];
  const contacts = contactsQuery.data ?? [];
  const partners = partnersQuery.data ?? [];
  const unread = contacts.filter((contact) => !contact.read).length;
  const recentContacts = [...contacts].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 4);
  const hasError = [servicesQuery, teamQuery, mediaQuery, partnersQuery, testimonialsQuery, ...(isAdmin ? [contactsQuery] : [])].some((query) => query.isError);
  const stats = [
    { label: 'Services', value: services.length, detail: 'Service offerings', path: '/dashboard/services', Icon: FiBriefcase, query: servicesQuery },
    { label: 'Team members', value: team.length, detail: 'People behind Verto', path: '/dashboard/team', Icon: FiUsers, query: teamQuery },
    ...(isAdmin ? [{ label: 'Unread messages', value: unread, detail: `${contacts.length} messages in total`, path: '/dashboard/contacts', Icon: FiMail, query: contactsQuery }] : []),
    { label: 'Media', value: mediaQuery.data?.length ?? 0, detail: 'Media library items', path: '/dashboard/media', Icon: FiImage, query: mediaQuery },
    { label: 'Partners', value: partners.length, detail: 'Partner organizations', path: '/dashboard/partners', Icon: FiUsers, query: partnersQuery },
    { label: 'Testimonials', value: testimonialsQuery.data?.length ?? 0, detail: 'Client stories', path: '/dashboard/testimonials', Icon: FiMessageSquare, query: testimonialsQuery },
  ];
  const shortcuts = [
    { title: 'Manage services', detail: 'Update offerings and capabilities', path: '/dashboard/services', Icon: FiBriefcase },
    { title: 'Update homepage', detail: 'Manage your hero slides', path: '/dashboard/hero-slides', Icon: FiEdit3 },
    { title: 'News & highlights', detail: 'Share the latest from Verto', path: '/dashboard/news-highlights', Icon: FiPlus },
  ];

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="mb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-accent-700">Your workspace</p><h1 className="text-2xl font-bold tracking-tight text-primary-900 sm:text-3xl">Dashboard overview</h1><p className="mt-2 text-sm leading-6 text-secondary-500">Welcome back, {user?.name?.split(' ')[0] ?? 'there'}. Here is what is happening across your website.</p></div>
        <span className="inline-flex items-center gap-2 rounded-xl border border-secondary-100 bg-white px-3.5 py-2.5 text-xs font-medium text-secondary-600"><FiCalendar aria-hidden="true" />{new Date().toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
      </div>

      {hasError && <p role="alert" className="rounded-xl border border-error-100 bg-error-50 px-4 py-3 text-sm text-error-700">Some dashboard data could not be loaded. Refresh the page to try again.</p>}
      <div className={`grid grid-cols-1 gap-3 sm:grid-cols-2 ${isAdmin ? 'xl:grid-cols-3 2xl:grid-cols-6' : 'xl:grid-cols-5'}`}>
        {stats.map(({ label, value, detail, path, Icon, query }) => (
          <Link key={path} to={path} className="group rounded-2xl border border-secondary-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-accent-200 hover:shadow-md focus-visible:outline-2 focus-visible:outline-accent-500">
            <div className="mb-5 flex items-center justify-between gap-2"><span className="grid h-10 w-10 place-items-center rounded-xl bg-primary-50 text-primary-600"><Icon size={18} aria-hidden="true" /></span><FiArrowRight className="text-secondary-300 transition group-hover:text-accent-600" aria-hidden="true" /></div>
            <p className="text-xs font-medium text-secondary-500">{label}</p><p className="mt-1 text-3xl font-bold tracking-tight text-primary-900 tabular-nums">{query.isLoading ? <span className="inline-block h-8 w-12 animate-pulse rounded bg-secondary-100" aria-label="Loading" /> : query.isError ? '—' : value}</p><p className="mt-2 text-[11px] leading-5 text-secondary-500">{detail}</p>
          </Link>
        ))}
      </div>

      <section><h2 className="mb-3 text-sm font-bold text-secondary-800">Quick access</h2><div className="grid gap-3 lg:grid-cols-3">
        {shortcuts.map(({ title, detail, path, Icon }) => <Link key={path} to={path} className="group flex items-center gap-3 rounded-xl border border-secondary-100 bg-white p-4 transition hover:border-accent-300"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent-50 text-accent-700"><Icon size={18} aria-hidden="true" /></span><div className="min-w-0 flex-1"><p className="text-sm font-semibold text-secondary-800">{title}</p><p className="mt-1 text-xs leading-5 text-secondary-500">{detail}</p></div><FiArrowRight className="shrink-0 text-secondary-400 group-hover:text-accent-600" aria-hidden="true" /></Link>)}
      </div></section>

      <div className={`grid items-start gap-6 ${isAdmin ? 'xl:grid-cols-2' : ''}`}>
        {isAdmin && <Panel title="Recent messages" description="The latest enquiries from your website." path="/dashboard/contacts">
          {contactsQuery.isLoading ? <div className="grid place-items-center py-12"><Spinner /></div> : contactsQuery.isError ? <Empty>Messages could not be loaded.</Empty> : recentContacts.length === 0 ? <Empty>Your new enquiries will appear here.</Empty> : <div className="divide-y divide-secondary-100">{recentContacts.map((contact) => <Link key={contact.id} to="/dashboard/contacts" className="flex items-start gap-3 px-5 py-4 transition hover:bg-secondary-50 sm:px-6"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary-50 text-xs font-bold text-primary-700">{initials(contact.name ?? '?')}</span><div className="min-w-0 flex-1"><div className="flex items-center justify-between gap-2"><p className="truncate text-sm font-semibold text-secondary-800">{contact.name}</p>{!contact.read && <span className="rounded-full bg-accent-50 px-2 py-1 text-[10px] font-semibold text-accent-700">New</span>}</div><p className="mt-1 truncate text-xs text-secondary-500">{contact.subject || contact.email}</p></div></Link>)}</div>}
        </Panel>}
        <Panel title="Your team" description="The people representing your business." path="/dashboard/team">
          {teamQuery.isLoading ? <div className="grid place-items-center py-12"><Spinner /></div> : teamQuery.isError ? <Empty>Team members could not be loaded.</Empty> : team.length === 0 ? <Empty>Add your first team member to get started.</Empty> : <div className="divide-y divide-secondary-100">{team.slice(0, 4).map((member) => <Link key={member.id} to="/dashboard/team" className="flex items-center gap-3 px-5 py-4 transition hover:bg-secondary-50 sm:px-6"><span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-accent-50 text-xs font-bold text-accent-700">{member.img || member.image ? <img src={member.img || member.image} alt="" className="h-full w-full object-cover" /> : initials(member.name ?? '?')}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-secondary-800">{member.name}</p><p className="mt-1 truncate text-xs text-secondary-500">{member.role || member.department || 'Team member'}</p></div><FiArrowRight className="text-secondary-300" aria-hidden="true" /></Link>)}</div>}
        </Panel>
      </div>

      <Panel title="Service offerings" description="Keep your expertise and capabilities up to date." path="/dashboard/services">
        {servicesQuery.isLoading ? <div className="grid place-items-center py-12"><Spinner /></div> : servicesQuery.isError ? <Empty>Services could not be loaded.</Empty> : services.length === 0 ? <Empty>Add your first service to showcase your expertise.</Empty> : <div className="grid sm:grid-cols-2 xl:grid-cols-3">{services.slice(0, 6).map((service) => <Link key={service.id} to="/dashboard/services" className="group flex min-w-0 items-start gap-3 border-b border-secondary-100 p-5 transition hover:bg-secondary-50 sm:p-6"><span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl bg-primary-50 text-primary-600">{service.img ? <img src={service.img} alt="" className="h-full w-full object-cover" /> : <FiBriefcase size={18} />}</span><div className="min-w-0"><p className="text-sm font-semibold leading-5 text-secondary-800 group-hover:text-accent-700">{service.title || 'Untitled service'}</p><p className="mt-1.5 line-clamp-2 text-xs leading-5 text-secondary-500">{service.short}</p><span className={`mt-3 inline-flex items-center gap-1.5 text-[10px] font-semibold ${service.active === false ? 'text-secondary-500' : 'text-accent-700'}`}><span className="h-1.5 w-1.5 rounded-full bg-current" />{service.active === false ? 'Inactive' : 'Active'}</span></div></Link>)}</div>}
      </Panel>

      {partners.length > 0 && <section className="rounded-2xl border border-secondary-100 bg-white p-5 sm:p-6"><div className="mb-5 flex items-center justify-between gap-3"><h2 className="text-sm font-bold text-secondary-800">Our partners</h2><Link to="/dashboard/partners" className="text-xs font-semibold text-accent-700 hover:underline">Manage partners</Link></div><div className="flex flex-wrap gap-3">{partners.slice(0, 8).map((partner) => <div key={partner.id} className="flex items-center gap-2.5 rounded-lg border border-secondary-100 px-3 py-2.5">{partner.logo && <img src={partner.logo} alt="" className="h-6 max-w-20 object-contain" />}<span className="text-xs font-medium text-secondary-600">{partner.name}</span></div>)}</div></section>}
    </div>
  );
}
