import SharedCalendarView from '../../components/SharedCalendarView';

export default function SharedCalendarPage({ params }) {
  return <SharedCalendarView shareId={params.id} />;
}

// This page is for public shared calendar views - no authentication required
export const dynamic = 'force-dynamic';
