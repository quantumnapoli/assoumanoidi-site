import { indiceRicerca } from "../../../ricerca";

export const revalidate = 300;
export const dynamicParams = false;
export const generateStaticParams = () => [{ lingua: "it" }, { lingua: "en" }];

export async function GET(_: Request, { params }: { params: Promise<{ lingua: string }> }) {
  return Response.json(await indiceRicerca((await params).lingua === "en" ? "en" : "it"));
}
