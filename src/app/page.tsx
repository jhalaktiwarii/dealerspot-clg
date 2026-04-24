import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function Home() {
  const cookieStore = await cookies();
  if (cookieStore.get("dealerspot_auth")?.value !== "1") {
    redirect("/login");
  }
  const backend = cookieStore.get("dealerspot_backend")?.value;
  if (backend !== "nosql" && backend !== "java") {
    redirect("/choose");
  }
  redirect("/inventory");
}
