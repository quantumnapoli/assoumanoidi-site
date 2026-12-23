import type { Metadata } from "next";
import { alternative } from "../../lingue";
import { Home } from "../../views/Home";

// i produttori si leggono dal database della piattaforma
export const revalidate = 300;

export const metadata: Metadata = { alternates: alternative("home", "en") };

export default function Page() {
  return <Home lingua="en" />;
}
