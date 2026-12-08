import { ClassroomPolicies } from "@/components/home/classroom-policies";
import { Hero } from "@/components/home/hero";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Living in the IT Era | Learning Portal",
  description:
    "Understand the technology that shapes your world — an interactive learning portal covering digital literacy, computer systems, networks, cybersecurity, and digital citizenship.",
};

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <ClassroomPolicies />
      </main>
      <Footer />
    </>
  );
}
