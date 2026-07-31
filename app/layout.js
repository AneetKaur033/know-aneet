export const metadata = {
  title: "Know Aneet",
  description: "Ask questions about Aneet Kaur, answered by a RAG pipeline over her resume and notes."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif" }}>
        {children}
      </body>
    </html>
  );
}
