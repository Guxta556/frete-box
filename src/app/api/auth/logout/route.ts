import { clearSessionCookie } from "@/lib/auth";
import { jsonOk, handleApiError } from "@/lib/api-helpers";

export async function POST() {
  try {
    await clearSessionCookie();
    return jsonOk({ message: "Logout realizado com sucesso" });
  } catch (err) {
    return handleApiError(err);
  }
}