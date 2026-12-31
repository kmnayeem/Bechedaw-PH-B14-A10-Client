"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import ListingForm from "@/components/ListingForm";
import { api, type Listing } from "@/lib/api";
import { ErrorBox } from "@/components/ui";

function EditListingInner() {
  const params = useParams<{ id: string }>();
  const [listing, setListing] = useState<Listing | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api.get<{ listing: Listing }>(`/api/seller/listings/${params.id}`).then((r) => setListing(r.listing)).catch((e) => setError(e instanceof Error ? e.message : "Could not load listing."));
  }, [params.id]);
  return (
    <div>
      <h1 className="mb-6 text-2xl font-extrabold tracking-tight">Edit Listing</h1>
      {error ? <ErrorBox message={error} /> : !listing ? <div className="h-64 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" /> : (
        <>
          <p className="mb-4 max-w-2xl text-sm text-stone-500">Editing an approved listing sends it back for re-approval so the public listing always matches what an admin approved.</p>
          <ListingForm key={listing._id} listing={listing} />
        </>
      )}
    </div>
  );
}

export default function EditListing() { return <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />}><EditListingInner /></Suspense>; }
