import { LangProvider } from "@/i18n/client";

/** The staff dashboard stays in English, whatever language the public site is set to. */
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <LangProvider lang="en">
      <div lang="en">{children}</div>
    </LangProvider>
  );
}
