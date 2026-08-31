import { createClient } from "@/lib/supabase/client";
import type { Review, WishlistItem, Place } from "./types";

export const supabase = createClient();

export async function toggleFavouritePlace(placeId: string, userId: string, isCurrentlyFavourite: boolean) {
  if (isCurrentlyFavourite) {
    return await supabase.from("place_favourites").delete().match({ place_id: placeId, user_id: userId });
  } else {
    return await supabase.from("place_favourites").insert({ place_id: placeId, user_id: userId });
  }
}

export async function addVisitReview(visitId: string, userId: string, spaceId: string, review: Omit<Review, "userId">) {
  return await supabase.from("reviews").upsert({
    visit_id: visitId,
    user_id: userId,
    space_id: spaceId,
    food_rating: review.food,
    ambience_rating: review.ambience,
    service_rating: review.service,
    value_rating: review.value,
    overall_rating: review.overall,
    review_text: review.note,
    would_return: review.wouldReturn
  });
}

export async function markWishlistVisited(wishlistId: string, spaceId: string, placeId: string) {
  return await supabase.from("wishlist_entries")
    .update({ status: "Visited" })
    .match({ id: wishlistId, space_id: spaceId });
}

export async function saveNewVisit(spaceId: string, userId: string, visitDetails: any) {
  // 1. Ensure place exists (if new place)
  // Since we pick from a dropdown in composer currently, it's an existing place
  const { placeId, date, title, note, dishes, photoUrl } = visitDetails;

  // 2. Insert Visit
  const { data: visit, error: visitError } = await supabase.from("visits").insert({
    space_id: spaceId,
    place_id: placeId,
    created_by: userId,
    visited_on: date,
    title,
    memory_note: note,
  }).select().single();

  if (visitError || !visit) return { error: visitError };

  // 3. Insert Photo
  if (photoUrl) {
    // Determine mime type and upload... or if it's already uploaded just link it
    // We'll skip for now if it's just a placeholder
  }

  // 4. Insert Dishes
  if (dishes.length > 0) {
    const dishesToInsert = dishes.map((d: any) => ({
      space_id: spaceId,
      visit_id: visit.id,
      created_by: userId,
      name: d.name,
      dish_type: "food"
    }));
    await supabase.from("dishes").insert(dishesToInsert);
  }

  return { data: visit };
}
