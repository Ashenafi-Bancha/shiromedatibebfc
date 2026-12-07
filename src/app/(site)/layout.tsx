import { Nav } from "@/components/layout/Nav";
import { BackButton } from "@/components/layout/BackButton";
import { Footer } from "@/components/layout/Footer";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { Cursor } from "@/components/layout/Cursor";
import { Loader } from "@/components/layout/Loader";
import { ScrollProgress } from "@/components/layout/ScrollProgress";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Loader />
      <SmoothScroll />
      <ScrollProgress />
      <Cursor />
      <Nav />
      <BackButton />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
