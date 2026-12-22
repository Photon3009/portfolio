import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { blogs, formatDate, getBlog } from "../blogs";
import Comments from "../../components/Comments";
import CopyLinkButton from "./copy-link-button";
import { bareSans } from "../bare-font";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return blogs.map((blog) => ({ slug: blog.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const blog = getBlog(slug);

  if (!blog) return { title: "not found" };

  const url = `/blogs/${blog.slug}`;

  return {
    title: blog.title,
    description: blog.summary,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: blog.title,
      description: blog.summary,
      url,
      images: [blog.thumbnail],
    },
    twitter: {
      card: "summary_large_image",
      title: blog.title,
      description: blog.summary,
      images: [blog.thumbnail],
    },
  };
}

export default async function BlogPage({ params }: PageProps) {
  const { slug } = await params;
  const blog = getBlog(slug);

  if (!blog) notFound();

  const { Content } = blog;

  if (blog.bare) {
    return (
      <main
        className={`${bareSans.className} min-h-screen bg-neutral-50 text-neutral-900 antialiased`}
      >
        <div className="mx-auto w-full max-w-[40rem] px-6 pb-32 pt-12 md:pt-20">
          <Link
            href="/blogs"
            className="text-sm text-neutral-400 transition-colors hover:text-neutral-600 xl:fixed xl:left-[calc(50%-35rem)] xl:top-[5.2rem]"
          >
            ← Back
          </Link>
          <header className="flex items-start justify-between gap-4 pb-8 pt-6 xl:pt-0">
            <div>
              <h1 className="pb-1.5 font-[family-name:var(--font-lw-title)] text-[26px] font-normal leading-tight">
                {blog.title}
              </h1>
              <p className="text-sm text-neutral-400">
                <time dateTime={blog.date}>{formatDate(blog.date)}</time>
                <span aria-hidden="true"> · </span>
                {blog.readingMinutes} min read
              </p>
              {blog.kicker && (
                <p className="mt-1 text-[13px] text-neutral-400">{blog.kicker}</p>
              )}
            </div>
            <div className="shrink-0 pt-1.5 [&_button]:!font-[inherit] [&_button]:!text-neutral-400">
              <CopyLinkButton />
            </div>
          </header>
          <Content />
          <div className="font-lw">
            <Comments slug={blog.slug} />
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white text-[#191919] font-lw">
      <div
        className={`lw-post ${blog.wide ? "max-w-5xl" : "max-w-3xl"} mx-auto px-6 py-12`}
      >
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/blogs"
            className="lw-meta text-sm text-[#191919]/60 hover:text-[#191919] transition-colors"
          >
            ← back to museum
          </Link>
          <CopyLinkButton />
        </div>
        <header className={blog.wide ? "mx-auto max-w-[40rem]" : ""}>
          <h1 className="mt-10 mb-3">{blog.title}</h1>
          {blog.kicker && (
            <p className="lw-meta text-[15px] text-[#191919]/50 mb-2">
              {blog.kicker}
            </p>
          )}
          <p className="lw-meta flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-[#191919]/45 mb-10">
            <time dateTime={blog.date}>{formatDate(blog.date)}</time>
            <span aria-hidden="true">·</span>
            <span>{blog.readingMinutes} min read</span>
          </p>
        </header>
        <div>
          <Content />
        </div>
        <Comments slug={blog.slug} />
      </div>
    </main>
  );
}
