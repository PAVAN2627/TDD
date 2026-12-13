import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useEventsStore, Event } from '@/stores/eventsStore';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

interface FormData {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  price: string;
  seatsTotal: string;
}

const initialFormData: FormData = {
  eventCode: '',
  name: '',
  venue: '',
  category: 'CONCERT',
  dateTime: '',
  price: '',
  seatsTotal: '',
};

export default function AdminEventForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { createEvent, updateEvent, fetchEvent } = useEventsStore();
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingEvent, setIsLoadingEvent] = useState(!!id);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const isEditing = !!id;

  useEffect(() => {
    const loadEvent = async () => {
      if (!id) return;
      try {
        const event = await fetchEvent(id);
        setFormData({
          eventCode: event.eventCode,
          name: event.name,
          venue: event.venue,
          category: event.category,
          dateTime: format(new Date(event.dateTime), "yyyy-MM-dd'T'HH:mm"),
          price: String(event.price),
          seatsTotal: String(event.seatsTotal),
        });
      } catch (error: unknown) {
        const err = error as { response?: { data?: { error?: string } } };
        toast.error(err.response?.data?.error || 'Failed to load event');
        navigate('/admin/events');
      } finally {
        setIsLoadingEvent(false);
      }
    };
    loadEvent();
  }, [id, fetchEvent, navigate]);

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.eventCode.trim()) newErrors.eventCode = 'Event code is required';
    else if (formData.eventCode.trim().length < 3) newErrors.eventCode = 'Event code must be at least 3 characters';
    else if (formData.eventCode.trim().length > 20) newErrors.eventCode = 'Event code must be at most 20 characters';

    if (!formData.name.trim()) newErrors.name = 'Name is required';
    else if (formData.name.trim().length < 3) newErrors.name = 'Name must be at least 3 characters';

    if (!formData.venue.trim()) newErrors.venue = 'Venue is required';
    else if (formData.venue.trim().length < 3) newErrors.venue = 'Venue must be at least 3 characters';

    if (!formData.dateTime) newErrors.dateTime = 'Date and time is required';
    else if (new Date(formData.dateTime) < new Date()) newErrors.dateTime = 'Date must be in the future';

    if (!formData.price) newErrors.price = 'Price is required';
    else if (parseFloat(formData.price) <= 0) newErrors.price = 'Price must be positive';

    if (!formData.seatsTotal) newErrors.seatsTotal = 'Seats total is required';
    else if (parseInt(formData.seatsTotal) <= 0) newErrors.seatsTotal = 'Seats must be positive';
    else if (!Number.isInteger(parseFloat(formData.seatsTotal))) newErrors.seatsTotal = 'Seats must be a whole number';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    try {
      const data = {
        eventCode: formData.eventCode.trim(),
        name: formData.name.trim(),
        venue: formData.venue.trim(),
        category: formData.category as Event['category'],
        dateTime: new Date(formData.dateTime).toISOString(),
        price: parseFloat(formData.price),
        seatsTotal: parseInt(formData.seatsTotal, 10),
      };

      if (isEditing && id) {
        await updateEvent(id, data);
        toast.success('Event updated successfully');
      } else {
        await createEvent(data);
        toast.success('Event created successfully');
      }
      navigate('/admin/events');
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string; details?: Array<{ field: string; message: string }> } } };
      const message = err.response?.data?.error || 'Failed to save event';
      toast.error(message);
      if (err.response?.data?.details) {
        const fieldErrors: Record<string, string> = {};
        err.response.data.details.forEach((d) => {
          fieldErrors[d.field] = d.message;
        });
        setErrors(fieldErrors);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error for this field
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  if (isLoadingEvent) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="w-12 h-12 text-primary-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <Link to="/admin/events" className="inline-flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-6">
        <ArrowLeft className="w-5 h-5" />
        <span>Back to events</span>
      </Link>

      <h1 className="text-3xl font-bold text-gray-900 mb-8">
        {isEditing ? 'Edit Event' : 'Create Event'}
      </h1>

      <form onSubmit={handleSubmit} className="card p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="eventCode" className="label">
              Event Code <span className="text-red-500">*</span>
            </label>
            <input
              id="eventCode"
              name="eventCode"
              type="text"
              value={formData.eventCode}
              onChange={handleInputChange}
              placeholder="e.g., CONF2025"
              className={`input ${errors.eventCode ? 'input-error' : ''}`}
              disabled={isEditing}
            />
            <p className="text-xs text-gray-500 mt-1">Unique identifier (3-20 characters)</p>
            {errors.eventCode && <p className="text-sm text-red-600 mt-1">{errors.eventCode}</p>}
          </div>

          <div>
            <label htmlFor="category" className="label">
              Category <span className="text-red-500">*</span>
            </label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleInputChange}
              className="input"
            >
              <option value="CONCERT">Concert</option>
              <option value="CONFERENCE">Conference</option>
              <option value="SPORTS">Sports</option>
              <option value="THEATRE">Theatre</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="name" className="label">
            Event Name <span className="text-red-500">*</span>
          </label>
          <input
            id="name"
            name="name"
            type="text"
            value={formData.name}
            onChange={handleInputChange}
            placeholder="e.g., Summer Music Festival 2025"
            className={`input ${errors.name ? 'input-error' : ''}`}
          />
          {errors.name && <p className="text-sm text-red-600 mt-1">{errors.name}</p>}
        </div>

        <div>
          <label htmlFor="venue" className="label">
            Venue <span className="text-red-500">*</span>
          </label>
          <input
            id="venue"
            name="venue"
            type="text"
            value={formData.venue}
            onChange={handleInputChange}
            placeholder="e.g., DY Patil Stadium, Navi Mumbai"
            className={`input ${errors.venue ? 'input-error' : ''}`}
          />
          {errors.venue && <p className="text-sm text-red-600 mt-1">{errors.venue}</p>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="dateTime" className="label">
              Date and Time <span className="text-red-500">*</span>
            </label>
            <input
              id="dateTime"
              name="dateTime"
              type="datetime-local"
              value={formData.dateTime}
              onChange={handleInputChange}
              className={`input ${errors.dateTime ? 'input-error' : ''}`}
            />
            {errors.dateTime && <p className="text-sm text-red-600 mt-1">{errors.dateTime}</p>}
          </div>

          <div>
            <label htmlFor="price" className="label">
              Ticket Price (₹) <span className="text-red-500">*</span>
            </label>
            <input
              id="price"
              name="price"
              type="number"
              step="0.01"
              min="0.01"
              value={formData.price}
              onChange={handleInputChange}
              placeholder="1499"
              className={`input ${errors.price ? 'input-error' : ''}`}
            />
            {errors.price && <p className="text-sm text-red-600 mt-1">{errors.price}</p>}
          </div>
        </div>

        <div>
          <label htmlFor="seatsTotal" className="label">
            Total Seats <span className="text-red-500">*</span>
          </label>
          <input
            id="seatsTotal"
            name="seatsTotal"
            type="number"
            min="1"
            step="1"
            value={formData.seatsTotal}
            onChange={handleInputChange}
            placeholder="e.g., 500"
            className={`input ${errors.seatsTotal ? 'input-error' : ''}`}
          />
          {errors.seatsTotal && <p className="text-sm text-red-600 mt-1">{errors.seatsTotal}</p>}
        </div>

        <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-100">
          <Link to="/admin/events" className="btn-secondary">
            Cancel
          </Link>
          <button type="submit" disabled={isLoading} className="btn-primary">
            {isLoading ? (
              <span className="flex items-center">
                <Loader2 className="w-5 h-5 animate-spin mr-2" />
                {isEditing ? 'Updating...' : 'Creating...'}
              </span>
            ) : (
              isEditing ? 'Update Event' : 'Create Event'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}