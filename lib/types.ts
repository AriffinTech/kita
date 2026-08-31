export type PlaceCategory = "Cafe" | "Restaurant" | "Dessert" | "Bakery" | "Street food" | "Bar";
export type WishlistStatus = "Want to Try" | "Planning" | "Visited";
export type DishType = "food" | "dessert" | "drink" | "other";

export type Person = { id: string; name: string; initials: string; tone: "olive" | "clay" };
export type Dish = { id: string; name: string; price?: number; note?: string; type: DishType; favourite?: boolean };
export type Review = { userId: string; food: number; ambience: number; service: number; value: number; overall: number; note?: string; wouldReturn: boolean };
export type Visit = { id: string; placeId: string; date: string; title?: string; note?: string; spend?: number; photos: string[]; dishes: Dish[]; reviews: Review[] };
export type Place = { id: string; name: string; area: string; category: PlaceCategory; cuisine: string; price: 1 | 2 | 3 | 4; image: string; favouriteBy: string[]; visits: Visit[]; address?: string; mapsUrl?: string };
export type WishlistItem = { id: string; place: Omit<Place, "visits" | "favouriteBy">; addedBy: string; reason: string; priority: "Low" | "Medium" | "High"; status: WishlistStatus };
export type JournalState = { places: Place[]; wishlist: WishlistItem[]; people: Person[]; activeUserId: string; spaceId?: string };

export const reviewScore = (review: Review) => Number(((review.food + review.ambience + review.service + review.value + review.overall) / 5).toFixed(1));
export const visitScore = (visit: Visit) => visit.reviews.length ? Number((visit.reviews.reduce((sum, review) => sum + reviewScore(review), 0) / visit.reviews.length).toFixed(1)) : undefined;
export const placeScore = (place: Place) => {
  const reviews = place.visits.flatMap((visit) => visit.reviews);
  return reviews.length ? Number((reviews.reduce((sum, review) => sum + reviewScore(review), 0) / reviews.length).toFixed(1)) : undefined;
};
