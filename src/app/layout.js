import "./globals.css";

export const metadata = {
  title: "Local AI Assistant",
  description: "Your private, local ChatGPT-style assistant powered by Ollama.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
