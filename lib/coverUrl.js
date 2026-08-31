import { supabase } from "@/lib/supabaseClient";

/**
 * Resolves a course's cover image: an uploaded file takes priority,
 * otherwise a pasted external URL. Returns null when neither is set.
 */
export function courseCoverUrl(course) {
  if (!course) return null;
  if (course.cover_path) {
    return supabase.storage.from("course-materials").getPublicUrl(course.cover_path).data.publicUrl;
  }
  return course.cover_url || null;
}
