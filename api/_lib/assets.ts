import { findResource, findWeekLesson } from "../../shared/course.js";
import { getConfirmedEnrollment } from "./auth.js";
import { hasCourseAuthEnv } from "./env.js";
import { json, missingBackend } from "./http.js";
import { createSignedAssetUrl } from "./supabase.js";

const RESOURCE_TTL_SECONDS = 60;
const VIDEO_TTL_SECONDS = 900;

function noStore(response: Response): Response {
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export async function handleResource(request: Request): Promise<Response> {
  if (!hasCourseAuthEnv()) return missingBackend();

  const access = await getConfirmedEnrollment(request);
  if (!access.enrollment) {
    return json({ error: access.error, needsAuth: access.status === 401 }, access.status);
  }

  const id = new URL(request.url).searchParams.get("id")?.trim() ?? "";
  const resource = findResource(id);
  if (!resource) {
    return json({ error: "Unknown resource." }, 404);
  }

  const { signedUrl, error } = await createSignedAssetUrl(
    resource.objectKey,
    RESOURCE_TTL_SECONDS,
    resource.downloadName,
  );

  if (error || !signedUrl) {
    return json({ error: "Could not prepare this download." }, 500);
  }

  return noStore(
    new Response(null, {
      status: 302,
      headers: {
        Location: signedUrl,
        "Cache-Control": "no-store",
      },
    }),
  );
}

export async function handleVideo(request: Request): Promise<Response> {
  if (!hasCourseAuthEnv()) return missingBackend();

  const access = await getConfirmedEnrollment(request);
  if (!access.enrollment) {
    return json({ error: access.error, needsAuth: access.status === 401 }, access.status);
  }

  const lessonId = new URL(request.url).searchParams.get("lesson")?.trim() ?? "";
  const lesson = findWeekLesson(lessonId);
  if (!lesson) {
    return json({ error: "Unknown lesson." }, 404);
  }

  const { signedUrl, error } = await createSignedAssetUrl(
    lesson.objectKey,
    VIDEO_TTL_SECONDS,
  );

  if (error || !signedUrl) {
    return json({ error: "Could not prepare this video." }, 500);
  }

  return json({ url: signedUrl, expiresIn: VIDEO_TTL_SECONDS });
}
