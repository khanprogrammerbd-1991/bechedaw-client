import Image from "next/image";
import Link from "next/link";

export default function ListingCard({ listing }) {
  const imageUrl =
    listing.images?.[0] ||
    "https://placehold.co/600x400?text=Bechedaw+Item";

  return (
    <article className="card border border-base-300 bg-base-100 shadow-sm transition-shadow hover:shadow-md">
      <figure className="relative h-48 w-full overflow-hidden bg-base-200">
        <Image
          src={imageUrl}
          alt={listing.title}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover"
        />
      </figure>

      <div className="card-body p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="card-title line-clamp-1 text-base font-semibold">
            {listing.title}
          </h3>
          {listing.condition && (
            <span className="badge badge-outline badge-sm shrink-0 capitalize">
              {listing.condition}
            </span>
          )}
        </div>

        <p className="text-lg font-bold text-primary">
          ৳{Number(listing.price).toLocaleString()}
        </p>

        <p className="text-xs text-base-content/70">
          {listing.location || "Bangladesh"}
        </p>

        <div className="card-actions mt-2 justify-end">
          <Link
            href={`/listings/${listing._id}`}
            className="btn btn-primary btn-sm w-full"
          >
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}
