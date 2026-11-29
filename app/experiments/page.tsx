import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import Plate from "./Plate";
import styles from "./lab.module.css";

export const metadata: Metadata = {
  title: "experiments",
  description: "things i've built — products, side projects, and weekend tinkers.",
};

interface Project {
  name: string;
  description: ReactNode;
  image: string;
  link?: string;
  /** Short stack / format tags, shown in the mono meta line. */
  stack: string[];
  /** Gets the wide slot at the top of the page. */
  featured?: boolean;
}

const projects: Project[] = [
  {
    name: "Who Presses Next",
    image: "/projects/who-presses-next.jpg",
    link: "/who-presses-next",
    stack: ["three.js", "webgl", "web audio"],
    featured: true,
    description: (
      <>
        <strong>Who Presses Next</strong> is a talk about the intelligence explosion, built as a
        real-time 3D film instead of slides. Every step is one press of a NEXT key, and a counter
        tracks who pressed it: <em>you</em> or <em>it</em>. Halfway through, a robot arm that builds
        better robot arms reaches over and presses the key itself, and the deck starts advancing on
        its own, faster each time, until you stop it. Ten WebGL scenes in three.js, synthesized
        sound, and every number sourced on screen.
      </>
    ),
  },
  {
    name: "Muze",
    image: "/graph.png",
    link: "https://github.com/Photon3009/muze",
    stack: ["macos", "on-device ocr", "local-first"],
    description: (
      <>
        <strong>Muze</strong> is the co-founder of your life, a local-first macOS app that quietly
        remembers everything you see, then lets you chat with it, map it, and explore it. It
        passively watches your screen, reads the text on it with on-device OCR, and turns your day
        into a searchable memory. Then it gives you every way back in: chat with it, feed on it,
        map it, board it, budget it. All of it runs on localhost nothing ever leaves your machine.
      </>
    ),
  },
  {
    name: "Sense",
    image: "/projects/sense.png",
    link: "https://chromewebstore.google.com/detail/sense/ffebbefapkicgiaffdjihkpaoglblfia",
    stack: ["browser extension", "webgpu"],
    description: (
      <>
        <strong>Sense</strong> is a browser extension that helps you understand text{" "}
        <em>in context</em>, not just as isolated dictionary definitions. Instead of sending your
        data to the cloud, it runs AI locally using WebGPU, giving you instant, private, and
        unlimited explanations right inside your browser. Just highlight any word or sentence, and
        Sense explains what it means <em>in that specific situation</em>—making reading smoother,
        faster, and distraction-free.
      </>
    ),
  },
  {
    name: "Formula 1, Explained for Rookies",
    image: "/projects/f1.png",
    link: "https://f1-for-rookies.vercel.app/",
    stack: ["explainer", "web"],
    description: (
      <>
        From 230 mph speeds to cutting-edge engineering, Formula 1 is where sport meets science at
        its absolute limit. This beginner-friendly guide breaks down the chaos, strategy, and
        innovation behind the grid—so you can understand why millions around the world are hooked
        on what&apos;s often called the most expensive experiment in entertainment.
      </>
    ),
  },
  {
    name: "AI voice agent with Outbound calls",
    stack: ["twilio sip", "livekit", "llm"],
    description:
      "An AI-powered voice assistant capable of making automated outbound calls using a robust architecture combining Twilio SIP, LiveKit, and speech-to-text/text-to-speech models. The system dynamically converses with users in real-time, leveraging LLMs for intelligent responses, and uses LiveKit for low-latency audio streaming. Built to handle scalable call campaigns, real-time call routing, and contextual dialogue flow, making it ideal for use cases like customer support, surveys, and lead generation.",
    image: "/projects/voiceaiagent.svg",
    link: "https://github.com/Photon3009/debt-collector-voice-agent",
  },
  {
    name: "cisoinbox",
    stack: ["imap", "elasticsearch", "rag"],
    description:
      "An end-to-end system that syncs multiple IMAP inboxes in real-time, categorizes incoming emails using AI, stores and indexes them in Elasticsearch, and provides a web-based UI to search and manage conversations. Includes Slack and Webhook integrations and AI-powered reply suggestions using RAG.",
    image: "/projects/ciso.png",
    link: "https://github.com/Photon3009/cisoinbox",
  },
  {
    name: "Multi-Agent Tutoring Bot",
    stack: ["multi-agent", "tool use"],
    description:
      "This assistant (the Tutor Agent) handle questions across different subjects. Instead of being a monolithic system, it will intelligently route questions to specialized agents, each an expert in its domain (e.g., mathematics, physics). These specialist agents might also need to use tools (like a calculator or a data lookup function) to provide accurate answers.",
    image: "/projects/agentbot.png",
    link: "https://github.com/Photon3009/Multi-Agent-Tutoring-Bot",
  },
  {
    name: "Abnormal File Vault",
    stack: ["react", "django", "docker"],
    description:
      "A full-stack, secure and efficient file hosting application. Using React, Django, and Docker, you will implement: File Deduplication – Optimizing storage efficiency by eliminating redundant files. Search & Filtering – Enabling users to efficiently retrieve files based on multiple attributes.",
    image: "/projects/vault.avif",
    link: "https://github.com/Photon3009/abnormal-file-vault",
  },
  {
    name: "Wi-Desktop App",
    stack: ["flutter", "c++"],
    description:
      "This project involves building a Windows-compatible Flutter application that allows users to log in via an API and, upon successful login, displays live CPU and RAM usage. The system fetches real-time system metrics from a C++ Windows service, which updates the Flutter UI every 5 seconds. It tests frontend responsiveness, backend integration, and desktop app development using Flutter and C++.",
    image: "/projects/wijungle.png",
    link: "https://github.com/Photon3009/WiJungle",
  },
  {
    name: "Sentiment Analyzer",
    stack: ["fastapi", "typescript"],
    description:
      "A full-stack web application that analyzes the sentiment of reviews of a Google Play Store app using FastAPI and typescript.",
    image: "/projects/sentiment.png",
    link: "https://github.com/Photon3009/Play-Store-review-sentiment-analyzer",
  },
  {
    name: "Hackmate App",
    stack: ["flutter"],
    description:
      "A flutter app that matches hackathon participants with like-minded individuals who share common interests and goals. If two users swipe right on each other, they can start chatting within the app to discuss their project ideas and goals.",
    image: "/projects/hackmate.png",
    link: "https://github.com/Photon3009/Hackmate",
  },
  {
    name: "Auberge App",
    stack: ["flutter", "firebase", "sheets api"],
    description:
      "A Flutter-based hostel management app that streamlines announcements, maintenance, and mess tracking. It enables residents to view menus, submit complaints, and rate food—all in one sleek interface. Built with Firebase and Google Sheets API, it’s efficient, user-friendly, and open-source.",
    image: "/projects/auberge.gif",
    link: "https://github.com/Photon3009/Auberge",
  },
];

/** Where a link goes, in words a visitor recognizes. */
function linkLabel(link?: string) {
  if (!link) return null;
  if (link.includes("github.com")) return "source";
  if (link.includes("chromewebstore.google.com")) return "chrome web store";
  return "live";
}

function Meta({ project }: { project: Project }) {
  const label = linkLabel(project.link);
  return (
    <p className="mt-2 font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#191919]/40">
      {project.stack.join(" · ")}
      {label && (
        <>
          <span aria-hidden="true"> · </span>
          <span className="whitespace-nowrap text-[#191919]/65 transition-colors group-hover:text-[#191919]">
            {label} <span aria-hidden="true">↗</span>
          </span>
        </>
      )}
    </p>
  );
}

/** Wraps an entry in its link (new tab, like the rest of the site's outbound links). */
function Entry({
  project,
  className,
  children,
}: {
  project: Project;
  className: string;
  children: ReactNode;
}) {
  const cls = `group ${styles.host} block rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-[#191919]/40 focus-visible:ring-offset-8 ${className}`;
  return project.link ? (
    <a href={project.link} target="_blank" rel="noopener noreferrer" className={cls} data-plate-host>
      {children}
    </a>
  ) : (
    <div className={cls} data-plate-host>
      {children}
    </div>
  );
}


export default function ExperimentsPage() {
  const featured = projects.find((p) => p.featured);
  const rest = projects.filter((p) => p !== featured);

  return (
    <main className="min-h-screen bg-white text-[#191919]">
      <div className="max-w-5xl mx-auto px-6 py-16">
        <Link
          href="/"
          className="text-sm text-[#191919]/60 hover:text-[#191919] transition-colors"
        >
          ← back
        </Link>

        <div className="mt-8 mb-3 flex items-end gap-3">
          <h1 className="text-3xl font-semibold">experiments</h1>
          <Image
            src="/experiments.png"
            alt=""
            width={33}
            height={44}
            className="mb-1 -rotate-6 object-contain"
            priority
          />
        </div>
        <p className="mb-16 text-[#191919]/70 leading-relaxed">
          things i&apos;ve built — products, side projects, and weekend tinkers.
        </p>

        {featured && (
          <Entry
            project={featured}
            className="mb-24 grid grid-cols-1 items-center gap-10 md:grid-cols-[minmax(0,420px)_1fr] md:gap-16"
          >
            <div className="relative w-full max-w-[420px]">
              <Plate
                name={featured.name}
                src={featured.image}
                sizes="(min-width: 768px) 420px, 90vw"
                priority
              />
            </div>
            <div className="min-w-0">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#191919]/40">
                latest
              </p>
              <h2 className="mt-2 text-2xl font-semibold leading-tight">{featured.name}</h2>
              <p className="mt-3 text-[#191919]/80 leading-relaxed">{featured.description}</p>
              <Meta project={featured} />
            </div>
          </Entry>
        )}

        <h2 className="text-xl font-semibold mb-10">everything else</h2>
        <div className="grid grid-cols-1 items-start gap-x-12 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((project, i) => (
            <Entry key={project.name} project={project} className="min-w-0">
              <div className="relative w-full max-w-[280px]">
                <Plate
                  name={project.name}
                  src={project.image}
                  sizes="(min-width: 640px) 280px, 90vw"
                  delay={0.35 + i * 0.16}
                />
              </div>
              <h3 className="mt-7 text-lg font-semibold leading-snug">{project.name}</h3>
              <p className="mt-1 text-sm text-[#191919]/75 leading-relaxed">{project.description}</p>
              <Meta project={project} />
            </Entry>
          ))}
        </div>
      </div>
    </main>
  );
}
