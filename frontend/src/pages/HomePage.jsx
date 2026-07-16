import {
  ArrowRight,
  Car,
  Clock3,
  Dumbbell,
  Plane,
  RefreshCw,
  Sparkles,
  Star,
  Utensils,
  Waves,
  Wifi,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useFacilities } from "../hooks/useFacilities";
import { useRooms } from "../hooks/useRooms";
import { useRestaurant } from "../hooks/useRestaurant";
import { formatCurrency } from "../utils/formatCurrency";
import { FALLBACK_HOTEL_IMAGE, getImageUrl, withImageFallback } from "../utils/imageUrl";
import { truncate } from "../utils/truncate";

const heroImage = "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1400&q=85";

const fallbackRoomImages = [
  "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=900&q=85",
];

const fallbackMenuImages = [
  "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1551218808-94e220e084d2?auto=format&fit=crop&w=900&q=85",
];

const fallbackFacilityImages = {
  "swimming pool":
    "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=900&q=85",
  restaurant:
    "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=85",
};

const galleryFallbackImages = [
  "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=85",
];

const testimonials = [
  {
    name: "Mina Rahman",
    country: "Singapore",
    rating: 5,
    review: "Every detail felt intentional. The suite, service, and calm atmosphere were exceptional.",
  },
  {
    name: "Daniel Brooks",
    country: "Australia",
    rating: 5,
    review: "An elegant stay with thoughtful hospitality and beautiful interiors from arrival to departure.",
  },
  {
    name: "Sara Kim",
    country: "South Korea",
    rating: 5,
    review: "The experience felt private, polished, and deeply relaxing. We would return in a heartbeat.",
  },
];

const facilityIcons = {
  wifi: <Wifi size={22} />,
  restaurant: <Utensils size={22} />,
  spa: <Sparkles size={22} />,
  pool: <Waves size={22} />,
  shuttle: <Plane size={22} />,
  parking: <Car size={22} />,
  gym: <Dumbbell size={22} />,
  reception: <Clock3 size={22} />,
};

const getFacilityIcon = (facility) => {
  const value = `${facility.icon || ""} ${facility.name || ""}`.toLowerCase();

  if (value.includes("wifi")) return facilityIcons.wifi;
  if (value.includes("restaurant")) return facilityIcons.restaurant;
  if (value.includes("spa")) return facilityIcons.spa;
  if (value.includes("pool")) return facilityIcons.pool;
  if (value.includes("shuttle") || value.includes("airport")) return facilityIcons.shuttle;
  if (value.includes("parking")) return facilityIcons.parking;
  if (value.includes("gym") || value.includes("fitness")) return facilityIcons.gym;
  if (value.includes("reception")) return facilityIcons.reception;

  return <Sparkles size={22} />;
};

export default function HomePage() {
  const rooms = useRooms();
  const restaurant = useRestaurant();
  const facilities = useFacilities();

  return (
    <div className="home-page">
      {/* Hero Section - Static content without API dependency */}
      <section className="hero-section reveal-on-scroll">
        <div className="hero-copy">
          <div className="star-label" aria-label="Five star luxury hotel">
            <span aria-hidden="true">★★★★★</span>
            Luxury Hospitality
          </div>
          <p className="eyebrow">Experience Timeless Luxury at Aurevia Grand Palace</p>
          <h2>Discover elegant rooms, premium dining experiences, exceptional hospitality, and unforgettable moments crafted for every guest.</h2>
          <div className="trust-row">
            <span>Premium Hospitality</span>
            <span>Trusted by thousands of guests</span>
          </div>
          <div className="hero-actions">
            <Link className="primary-button large" to="/rooms">
              Book a Room
              <ArrowRight size={18} />
            </Link>
            <Link className="ghost-button large" to="/restaurant">
              Explore Restaurant
            </Link>
          </div>
        </div>

        <div className="hero-media" aria-label="Aurevia Grand Palace hotel ambience">
          <img
            alt="Aurevia Grand Palace - Luxury Hotel"
            src={heroImage}
          />
          <div className="rating-badge">
            <Star size={17} fill="currentColor" />
            <div>
              <strong>4.9/5</strong>
              <span>Guest Rating</span>
            </div>
          </div>
          <div className="availability-panel">
            <span>500+ Happy Guests</span>
            <strong>Luxury Stay</strong>
          </div>
        </div>
      </section>

      <section className="section-block reveal-on-scroll">
        <div className="section-heading">
          <p className="eyebrow">Rooms</p>
          <h2>Designed for quiet comfort</h2>
        </div>
        <AsyncSection
          emptyMessage="No featured rooms available."
          error={rooms.error}
          loading={rooms.loading}
          onRetry={rooms.refetch}
          skeleton={<CardSkeletonGrid count={3} />}
        >
          <div className="suite-grid">
            {rooms.featuredRooms.map((room, index) => (
              <article className="suite-card" key={room.id}>
                <img
                  alt={room.room_type_name || "Hotel room"}
                  loading="lazy"
                  onError={(event) => withImageFallback(event, fallbackRoomImages[index % fallbackRoomImages.length])}
                  src={getImageUrl(room.image, fallbackRoomImages[index % fallbackRoomImages.length])}
                />
                <div className="suite-card-body">
                  <span>{formatCurrency(room.price_override || room.base_price)}</span>
                  <h3>{room.room_type_name || `Room ${room.room_number}`}</h3>
                  <p>
                    {truncate(
                      room.notes ||
                        `${room.capacity || 2} guest capacity with room ${room.room_number} on floor ${room.floor}.`,
                      118,
                    )}
                  </p>
                  <Link className="room-link" to={`/rooms/${room.id}`}>
                    View Room
                    <ArrowRight size={15} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </AsyncSection>
      </section>

      <section className="experience-section reveal-on-scroll">
        <div className="experience-image">
          <img
            alt="Elegant hotel lobby"
            loading="lazy"
            src="https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1400&q=85"
          />
        </div>
        <div className="experience-copy">
          <p className="eyebrow">Our Experience</p>
          <h2>Crafted for the discerning traveler</h2>
          <p>
            Every detail at Aurevia Grand Palace is thoughtfully considered. From our 
            carefully appointed rooms to our attentive service, we create moments of 
            refined comfort that linger long after your stay.
          </p>
        </div>
      </section>

      <section className="section-block reveal-on-scroll">
        <div className="section-heading">
          <p className="eyebrow">Dining</p>
          <h2>Featured restaurant menus</h2>
        </div>
        <AsyncSection
          emptyMessage="No restaurant menu available."
          error={restaurant.error}
          loading={restaurant.loading}
          onRetry={restaurant.refetch}
          skeleton={<CardSkeletonGrid count={3} />}
        >
          <div className="menu-grid">
            {restaurant.featuredMenus.map((menu, index) => (
              <article className="menu-card" key={menu.id}>
                <img
                  alt={menu.name}
                  loading="lazy"
                  onError={(event) => withImageFallback(event, fallbackMenuImages[index % fallbackMenuImages.length])}
                  src={getImageUrl(menu.image, fallbackMenuImages[index % fallbackMenuImages.length])}
                />
                <div>
                  <span>{menu.category}</span>
                  <h3>{menu.name}</h3>
                  <p>{truncate(menu.description || "Premium dining selection from Aurevia restaurant.", 100)}</p>
                  <strong>{formatCurrency(menu.price)}</strong>
                </div>
              </article>
            ))}
          </div>
        </AsyncSection>
      </section>

      <section className="section-block facilities-section reveal-on-scroll">
        <div className="section-heading">
          <p className="eyebrow">Facilities</p>
          <h2>Everything for an effortless stay</h2>
        </div>
        <AsyncSection
          emptyMessage="No facilities available."
          error={facilities.error}
          loading={facilities.loading}
          onRetry={facilities.refetch}
          skeleton={<FacilitySkeletonGrid />}
        >
          <div className="facility-grid">
            {facilities.activeFacilities.slice(0, 8).map((facility) => {
              const fallback = fallbackFacilityImages[facility.name?.toLowerCase()] || FALLBACK_HOTEL_IMAGE;

              return (
                <article
                  className={`facility-card ${facility.image ? "with-image" : ""}`}
                  key={facility.id}
                >
                  {facility.image ? (
                    <img
                      alt={`${facility.name} at Aurevia`}
                      loading="lazy"
                      onError={(event) => withImageFallback(event, fallback)}
                      src={getImageUrl(facility.image, fallback)}
                    />
                  ) : null}
                  <div className="facility-content">
                    <div className="facility-icon">{getFacilityIcon(facility)}</div>
                    <h3>{facility.name}</h3>
                    <p>{truncate(facility.description || "Premium service for a comfortable stay.", 92)}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </AsyncSection>
      </section>

      <section className="section-block reveal-on-scroll">
        <div className="section-heading">
          <p className="eyebrow">Gallery</p>
          <h2>Moments of refined calm</h2>
        </div>
        <div className="gallery-grid">
          {galleryFallbackImages.map((image, index) => (
            <div className={`gallery-card ${index === 1 || index === 4 ? "tall" : ""}`} key={image + index}>
              <img alt="Luxury hotel interior" loading="lazy" src={image} />
            </div>
          ))}
        </div>
      </section>

      <section className="section-block reveal-on-scroll">
        <div className="section-heading">
          <p className="eyebrow">Testimonials</p>
          <h2>What guests remember most</h2>
        </div>
        <div className="testimonial-grid">
          {testimonials.map((testimonial) => (
            <article className="testimonial-card" key={testimonial.name}>
              <div className="testimonial-head">
                <div className="testimonial-avatar">{testimonial.name.charAt(0)}</div>
                <div className="testimonial-meta">
                  <strong>{testimonial.name}</strong>
                  <span>{testimonial.country}</span>
                </div>
              </div>
              <div className="testimonial-stars" aria-label={`${testimonial.rating} out of 5 stars`}>
                {Array.from({ length: testimonial.rating }).map((_, index) => (
                  <Star fill="currentColor" key={index} size={16} />
                ))}
              </div>
              <p>{testimonial.review}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function AsyncSection({ children, emptyMessage, error, loading, onRetry, skeleton }) {
  if (loading) return skeleton;
  if (error) return <RetryState message={error} onRetry={onRetry} />;

  const hasChildren = Array.isArray(children?.props?.children)
    ? children.props.children.length > 0
    : Boolean(children?.props?.children);

  if (!hasChildren) return <EmptyState message={emptyMessage} />;

  return children;
}

function RetryState({ message, onRetry }) {
  return (
    <div className="homepage-state">
      <p>{message}</p>
      <button className="ghost-button" type="button" onClick={onRetry}>
        <RefreshCw size={16} />
        Retry
      </button>
    </div>
  );
}

function EmptyState({ message }) {
  return <div className="homepage-state">{message}</div>;
}

function CardSkeletonGrid({ count }) {
  return (
    <div className="suite-grid">
      {Array.from({ length: count }).map((_, index) => (
        <article className="suite-card skeleton-card" key={index}>
          <div className="image-skeleton" />
          <div className="suite-card-body">
            <TextSkeleton lines={4} />
          </div>
        </article>
      ))}
    </div>
  );
}

function FacilitySkeletonGrid() {
  return (
    <div className="facility-grid">
      {Array.from({ length: 8 }).map((_, index) => (
        <article className="facility-card" key={index}>
          <div className="facility-content">
            <span className="skeleton-icon" />
            <TextSkeleton lines={3} />
          </div>
        </article>
      ))}
    </div>
  );
}

function TextSkeleton({ lines = 4 }) {
  return (
    <div className="skeleton-stack">
      {Array.from({ length: lines }).map((_, index) => (
        <span className={`skeleton-line ${index === 0 ? "short" : ""}`} key={index} />
      ))}
    </div>
  );
}