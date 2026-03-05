import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main-content" style={{ textAlign: "center", paddingTop: "4em" }}>
      <h1>404</h1>
      <p>Page not found.</p>
      <p>
        <Link href="/en">Home</Link>
        {" · "}
        <Link href="/en/blog">Blog</Link>
        {" · "}
        <Link href="/en/about">About</Link>
      </p>
    </main>
  );
}
