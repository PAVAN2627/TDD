import { useEffect, useState } from 'react';
import { useEventsStore } from '@/stores/eventsStore';
import { formatINR } from '@/lib/format';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, Armchair, Loader2, Search } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function AdminEvents() {
  const { events, isLoading, fetchEvents } = useEventsStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [addSeatsInputs, setAddSeatsInputs] = useState<Record<string, string>>({});
  const [addingSeatsId, setAddingSeatsId] = useState<string | null>(null);

  useEffect(() => {
    fetchEvents({ page: 1, limit: 100 });
  }, [fetchEvents]);

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) {
      return;
    }

    setDeletingId(id);
    try {
      const store = useEventsStore.getState();
      await store.deleteEvent(id);
      toast.success('Event deleted successfully');
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      toast.error(err.response?.data?.error || 'Failed to delete event');
    } finally {
      setDeletingId(null);
    }
  };

  const handleAddSeats = async (id: string) => {
    const seatsStr = addSeatsInputs[id];
    const seats = parseInt(seatsStr || '', 10);
    
    if (!seatsStr || isNaN(seats) || seats <= 0) {
      toast.error('Please enter a valid number of seats');
      return;
    }

    setAddingSeatsId(id);
    try {
      const store = useEventsStore.getState();
      await store.addSeats(id, seats);
      toast.success(`Added ${seats} seats successfully`);
      setAddSeatsInputs((prev) => ({ ...prev, [id]: '' }));
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      toast.error(err.response?.data?.error || 'Failed to add seats');
    } finally {
      setAddingSeatsId(null);
    }
  };

  const filteredEvents = events.filter((event) =>
    event.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    event.eventCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
    event.venue.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const categoryColors: Record<string, string> = {
    CONCERT: 'bg-purple-100 text-purple-800',
    CONFERENCE: 'bg-blue-100 text-blue-800',
    SPORTS: 'bg-green-100 text-green-800',
    THEATRE: 'bg-pink-100 text-pink-800',
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="w-12 h-12 text-primary-600 animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Manage Events</h1>
          <p className="text-gray-600">Create, edit, and manage events</p>
        </div>
        <Link to="/admin/events/new" className="btn-primary flex items-center space-x-2">
          <Plus className="w-5 h-5" />
          <span>New Event</span>
        </Link>
      </div>

      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search events..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input pl-10"
          />
        </div>
      </div>

      {filteredEvents.length === 0 ? (
        <div className="text-center py-16">
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No events found</h3>
          <p className="text-gray-600 mb-6">
            {searchQuery ? 'Try a different search term.' : 'Start by creating your first event.'}
          </p>
          <Link to="/admin/events/new" className="btn-primary">
            Create Event
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredEvents.map((event) => (
            <div key={event.id} className="card p-6">
              <div className="flex flex-col lg:flex-row lg:items-start gap-6">
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{event.name}</h3>
                      <p className="text-sm text-gray-500 font-mono">#{event.eventCode}</p>
                    </div>
                    <span className={`badge ${categoryColors[event.category]}`}>
                      {event.category}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mt-4">
                    <div>
                      <p className="text-gray-500">Date</p>
                      <p className="font-medium">{format(new Date(event.dateTime), 'dd MMM yyyy')}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Venue</p>
                      <p className="font-medium">{event.venue}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Price</p>
                      <p className="font-medium text-primary-700">{formatINR(event.price)}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Seats Available</p>
                      <p className="font-medium">
                        {event.seatsAvailable} / {event.seatsTotal}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-gray-600">Capacity</span>
                      <span className="font-medium">
                        {Math.round((event.seatsAvailable / event.seatsTotal) * 100)}% available
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-primary-600 h-2 rounded-full"
                        style={{ width: `${(event.seatsAvailable / event.seatsTotal) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-col space-y-3 min-w-[200px]">
                  <div className="flex gap-2">
                    <Link
                      to={`/admin/events/${event.id}/edit`}
                      className="btn-secondary flex-1 flex items-center justify-center space-x-2"
                    >
                      <Edit className="w-4 h-4" />
                      <span>Edit</span>
                    </Link>
                    <button
                      onClick={() => handleDelete(event.id, event.name)}
                      disabled={deletingId === event.id}
                      className="btn-danger flex-1 flex items-center justify-center space-x-2"
                    >
                      {deletingId === event.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          <Trash2 className="w-4 h-4" />
                          <span>Delete</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      type="number"
                      placeholder="Seats"
                      value={addSeatsInputs[event.id] || ''}
                      onChange={(e) =>
                        setAddSeatsInputs((prev) => ({ ...prev, [event.id]: e.target.value }))
                      }
                      className="input flex-1"
                      min="1"
                    />
                    <button
                      onClick={() => handleAddSeats(event.id)}
                      disabled={addingSeatsId === event.id || !addSeatsInputs[event.id]}
                      className="btn-primary flex items-center space-x-2"
                    >
                      {addingSeatsId === event.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          <Armchair className="w-4 h-4" />
                          <span>Add</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}