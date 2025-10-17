import Events from './Events.js';

function EventCard() {
    const events = [
        {
            id: 1,
            title: "Annual Science Fair",
            date: "March 15, 2024",
            time: "9:00 AM - 4:00 PM",
            location: "Science Building, Room 101",
            description: "Showcase of student research projects across all science disciplines.",
            organizer: "Faculty of Natural Sciences",
            imageUrl: "/images/science-fair.jpg"
        },
        // More events...
    ];

    return (
        <div className="events-container">
            {events.map(event => (
                <EventCard
                    key={event.id}
                    title={event.title}
                    date={event.date}
                    time={event.time}
                    location={event.location}
                    description={event.description}
                    organizer={event.organizer}
                    imageUrl={event.imageUrl}
                />
            ))}
        </div>
    );
}
export default EventCard;