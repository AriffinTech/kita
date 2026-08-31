import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { JournalApp } from "@/components/journal-app";

export default async function Page() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // 1. Fetch user profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile) {
    redirect("/onboarding");
  }

  // 2. Fetch space
  const { data: spaceMembers } = await supabase
    .from("space_members")
    .select("space_id, spaces(id, name), role")
    .eq("user_id", user.id)
    .is("left_at", null);

  if (!spaceMembers || spaceMembers.length === 0) {
    redirect("/onboarding");
  }

  const spaceId = spaceMembers[0].space_id;

  // 3. Fetch all space members
  const { data: allMembers } = await supabase
    .from("space_members")
    .select("user_id, profiles(id, display_name, avatar_path)")
    .eq("space_id", spaceId)
    .is("left_at", null);

  const people = allMembers?.map(m => {
    // @ts-ignore
    const p = Array.isArray(m.profiles) ? m.profiles[0] : m.profiles;
    return {
      id: p.id,
      name: p.display_name,
      initials: p.display_name.slice(0, 2).toUpperCase(),
      tone: "olive" as const,
    };
  }) || [];

  // 4. Fetch places & visits
  const { data: placesData } = await supabase
    .from("places")
    .select(`
      *,
      visits(
        *,
        photos(*),
        dishes(*),
        reviews(*)
      ),
      place_favourites(user_id)
    `)
    .eq("space_id", spaceId)
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  const places = placesData?.map(p => ({
    id: p.id,
    name: p.name,
    area: p.area,
    category: p.category,
    cuisine: p.cuisine[0] || "Various",
    price: p.price_level || 2,
    image: p.visits[0]?.photos[0]?.storage_path ? 
      supabase.storage.from("kita-media").getPublicUrl(p.visits[0].photos[0].storage_path).data.publicUrl : 
      "/placeholder.jpg",
    favouriteBy: p.place_favourites.map((f: any) => f.user_id),
    address: p.address,
    mapsUrl: p.maps_url,
    visits: p.visits.map((v: any) => ({
      id: v.id,
      placeId: v.place_id,
      date: v.visited_on,
      title: v.title,
      note: v.memory_note,
      spend: v.spend_amount,
      photos: v.photos.map((ph: any) => supabase.storage.from("kita-media").getPublicUrl(ph.storage_path).data.publicUrl),
      dishes: v.dishes.map((d: any) => ({
        id: d.id,
        name: d.name,
        price: d.price,
        note: d.note,
        type: d.dish_type
      })),
      reviews: v.reviews.map((r: any) => ({
        userId: r.user_id,
        food: r.food_rating,
        ambience: r.ambience_rating,
        service: r.service_rating,
        value: r.value_rating,
        overall: r.overall_rating,
        note: r.review_text,
        wouldReturn: r.would_return
      }))
    }))
  })) || [];

  // 5. Fetch Wishlist
  const { data: wishlistData } = await supabase
    .from("wishlist_entries")
    .select(`
      *,
      places(*)
    `)
    .eq("space_id", spaceId);
  
  const wishlist = wishlistData?.map(w => ({
    id: w.id,
    // @ts-ignore
    place: {
      id: w.places.id,
      name: w.places.name,
      area: w.places.area,
      category: w.places.category,
      cuisine: w.places.cuisine[0] || "Various",
      price: w.places.price_level || 2,
      image: "/placeholder.jpg",
    },
    addedBy: w.added_by,
    reason: w.reason || "",
    priority: (w.priority === 3 ? "High" : w.priority === 2 ? "Medium" : "Low") as "High" | "Medium" | "Low",
    status: w.status
  })) || [];

  const initialState = {
    places,
    wishlist,
    people,
    activeUserId: user.id,
    spaceId
  };

  return <JournalApp initialState={initialState} />;
}
