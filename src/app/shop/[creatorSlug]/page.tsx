import { redirect } from "next/navigation";

export default async function ShopLegacyRedirect({
  params,
  searchParams,
}: {
  params: Promise<{ creatorSlug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { creatorSlug } = await params;
  const sParams = await searchParams;
  const qs = new URLSearchParams(sParams as Record<string, string>).toString();

  redirect(`/${creatorSlug}${qs ? `?${qs}` : ""}`);
}
