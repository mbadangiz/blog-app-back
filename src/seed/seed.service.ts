import { Injectable, Logger, type OnApplicationBootstrap } from "@nestjs/common";
import { DataSource } from "typeorm";
import { hashPassword } from "../auth/password.util.js";
import { BlogCategories } from "../database/entities/blog-categories.entity.js";
import { Blogs } from "../database/entities/blogs.entity.js";
import { Category } from "../database/entities/category.entity.js";
import { Profile } from "../database/entities/profile.entity.js";
import { Users } from "../database/entities/user.entity.js";

export interface SeedResult {
  categoriesCreated: number;
  authorsCreated: number;
  profilesUpserted: number;
  blogsCreated: number;
}

const SEED_CATEGORIES = [
  "Technology",
  "Design",
  "Backend",
  "Frontend",
  "DevOps",
  "AI & ML",
  "Productivity",
  "Career",
];

type AuthorUsername = "alice" | "bob" | "sara" | "reza" | "niloofar" | "ali";

interface BlogSeedItem {
  title: string;
  summary: string;
  content: string;
  authorUsername: AuthorUsername;
  categories: string[];
  totalLikes: number;
  averageRates: number;
  daysAgo: number;
}

const SEED_BLOGS: BlogSeedItem[] = [
  {
    title: "Getting Started with NestJS and TypeORM",
    summary: "A practical guide to structuring NestJS modules with TypeORM and PostgreSQL.",
    content: "NestJS provides a modular architecture that pairs cleanly with TypeORM and PostgreSQL. In this guide we cover module boundaries, repository injection, and validation pipes.",
    authorUsername: "alice",
    categories: ["Backend", "Technology"],
    totalLikes: 84,
    averageRates: 4.9,
    daysAgo: 1,
  },
  {
    title: "Designing Accessible Component Libraries",
    summary: "Keyboard navigation, focus management, and ARIA patterns for modern UI kits.",
    content: "Accessibility is easiest when baked into your design system primitives from day one. We walk through focus traps, roving tabindex, and contrast tokens.",
    authorUsername: "bob",
    categories: ["Design", "Frontend"],
    totalLikes: 62,
    averageRates: 4.8,
    daysAgo: 2,
  },
  {
    title: "Zero-Downtime PostgreSQL Migrations",
    summary: "How to evolve database schemas safely in production without locking tables.",
    content: "Expand-and-contract migrations let you add columns, backfill data, and switch application reads without taking your API offline.",
    authorUsername: "alice",
    categories: ["Backend", "DevOps"],
    totalLikes: 95,
    averageRates: 4.9,
    daysAgo: 3,
  },
  {
    title: "Prompt Engineering for Reliable JSON Outputs",
    summary: "Techniques for getting deterministic structured responses from LLMs.",
    content: "Combining strict JSON schemas, clear few-shot examples, and validation retries turns flaky model outputs into dependable API integrations.",
    authorUsername: "alice",
    categories: ["AI & ML", "Backend"],
    totalLikes: 71,
    averageRates: 4.7,
    daysAgo: 4,
  },
  {
    title: "CSS Grid Layouts You Actually Need",
    summary: "Practical responsive grid patterns without media query bloat.",
    content: "Using auto-fit, minmax, and subgrid simplifies complex dashboard and editorial layouts while keeping stylesheets small and maintainable.",
    authorUsername: "bob",
    categories: ["Frontend", "Design"],
    totalLikes: 48,
    averageRates: 4.6,
    daysAgo: 5,
  },
  {
    title: "Docker Compose for Local Development",
    summary: "Spin up PostgreSQL, Redis, and healthchecks in a single command.",
    content: "A well-structured compose file with named volumes and healthchecks keeps every developer's local environment consistent.",
    authorUsername: "alice",
    categories: ["DevOps", "Technology"],
    totalLikes: 53,
    averageRates: 4.5,
    daysAgo: 6,
  },
  {
    title: "Deep Work Habits for Software Engineers",
    summary: "Protecting uninterrupted focus blocks in a meeting-heavy calendar.",
    content: "Batching code reviews, silencing non-urgent notifications, and writing crisp async updates can double your daily engineering throughput.",
    authorUsername: "bob",
    categories: ["Productivity", "Career"],
    totalLikes: 39,
    averageRates: 4.4,
    daysAgo: 7,
  },
  {
    title: "JWT Authentication Best Practices in Node.js",
    summary: "Token lifetimes, scrypt password hashing, and guard design in NestJS.",
    content: "Keep JWT payloads minimal, hash passwords with strong key-derivation functions, and validate every incoming request at the guard boundary.",
    authorUsername: "alice",
    categories: ["Backend", "Technology"],
    totalLikes: 88,
    averageRates: 4.8,
    daysAgo: 8,
  },
  {
    title: "Typography Scale and Vertical Rhythm",
    summary: "Building readable long-form blog interfaces with harmonic type scales.",
    content: "Choosing the right line length, line height, and heading hierarchy makes technical articles effortless to read across desktop and mobile.",
    authorUsername: "bob",
    categories: ["Design"],
    totalLikes: 31,
    averageRates: 4.5,
    daysAgo: 9,
  },
  {
    title: "Evaluating RAG Pipelines with Real Queries",
    summary: "Measuring retrieval recall and answer faithfulness before shipping.",
    content: "Before tuning prompts, measure whether your retriever actually surfaces the right chunks for representative user questions.",
    authorUsername: "alice",
    categories: ["AI & ML"],
    totalLikes: 67,
    averageRates: 4.7,
    daysAgo: 10,
  },
  {
    title: "Optimizing TypeScript Builds with ESM",
    summary: "Avoiding module resolution pitfalls in modern Node.js projects.",
    content: "Understanding nodenext resolution, explicit .js extensions, and clean tsconfig boundaries prevents subtle runtime import failures.",
    authorUsername: "alice",
    categories: ["Backend", "Frontend"],
    totalLikes: 44,
    averageRates: 4.3,
    daysAgo: 11,
  },
  {
    title: "Preparing for Senior Engineering Interviews",
    summary: "How to communicate trade-offs clearly in system design rounds.",
    content: "Interviewers care less about memorized buzzwords and more about how you reason through constraints, bottlenecks, and failure modes.",
    authorUsername: "bob",
    categories: ["Career", "Productivity"],
    totalLikes: 76,
    averageRates: 4.8,
    daysAgo: 12,
  },
  {
    title: "Effective Code Review Checklists",
    summary: "Catching correctness and maintainability issues without nitpicking.",
    content: "Focus reviews on data flow, edge cases, and API contracts while letting automated formatters and linters handle style.",
    authorUsername: "bob",
    categories: ["Productivity", "Career"],
    totalLikes: 29,
    averageRates: 4.2,
    daysAgo: 13,
  },
  {
    title: "CI/CD Pipelines with GitHub Actions",
    summary: "Fast caching, parallel lint checks, and safe deployment gates.",
    content: "Splitting lint, typecheck, and build jobs with pnpm store caching cuts pipeline feedback time to under two minutes.",
    authorUsername: "alice",
    categories: ["DevOps"],
    totalLikes: 58,
    averageRates: 4.6,
    daysAgo: 14,
  },
  {
    title: "State Management Without Over-Engineering",
    summary: "Knowing when server state and URL params are all you need.",
    content: "Keeping filters, search, and pagination in URL query parameters makes views shareable and removes unnecessary client stores.",
    authorUsername: "bob",
    categories: ["Frontend", "Technology"],
    totalLikes: 64,
    averageRates: 4.7,
    daysAgo: 15,
  },
  {
    title: "Indexing Strategies in PostgreSQL",
    summary: "B-tree, GIN, and partial indexes explained with query plans.",
    content: "Reading EXPLAIN ANALYZE output helps you place indexes where they actually eliminate sequential scans.",
    authorUsername: "alice",
    categories: ["Backend", "Technology"],
    totalLikes: 91,
    averageRates: 4.9,
    daysAgo: 16,
  },
  {
    title: "Dark Mode Color Tokens That Actually Work",
    summary: "Avoiding pure black backgrounds and muddy contrast in dark themes.",
    content: "Elevated dark surfaces with subtle slate tints and calibrated accent colors reduce eye strain and preserve visual hierarchy.",
    authorUsername: "bob",
    categories: ["Design", "Frontend"],
    totalLikes: 52,
    averageRates: 4.6,
    daysAgo: 17,
  },
  {
    title: "Fine-Tuning vs Retrieval for Domain Knowledge",
    summary: "Choosing the right architecture for fast-changing company data.",
    content: "When facts change daily, retrieval-augmented generation beats fine-tuning on cost, freshness, and citation accuracy.",
    authorUsername: "alice",
    categories: ["AI & ML", "Technology"],
    totalLikes: 45,
    averageRates: 4.4,
    daysAgo: 18,
  },
  {
    title: "Writing Technical RFCs Teams Actually Read",
    summary: "Structuring context, options considered, and open questions.",
    content: "A one-page RFC with clear trade-offs aligns engineering and product teams far faster than sprawling architecture docs.",
    authorUsername: "bob",
    categories: ["Career", "Productivity"],
    totalLikes: 22,
    averageRates: 4.1,
    daysAgo: 19,
  },
  {
    title: "Handling File Uploads Safely in Express and NestJS",
    summary: "Size limits, UUID filenames, and static asset serving.",
    content: "Never trust original filenames from clients; generate UUIDs, enforce strict size caps, and isolate upload directories.",
    authorUsername: "alice",
    categories: ["Backend", "DevOps"],
    totalLikes: 37,
    averageRates: 4.5,
    daysAgo: 20,
  },
  {
    title: "Micro-Interactions That Improve Perceived Speed",
    summary: "Subtle transitions and optimistic UI patterns for web apps.",
    content: "Fast skeleton states and crisp 150ms transitions make applications feel responsive even over slower mobile connections.",
    authorUsername: "bob",
    categories: ["Design", "Frontend"],
    totalLikes: 19,
    averageRates: 4.0,
    daysAgo: 21,
  },
  {
    title: "Observability Basics: Logs, Metrics, and Traces",
    summary: "Debugging production latency spikes with structured telemetry.",
    content: "Structured JSON logs paired with request correlation IDs let you trace slow endpoints across services in seconds.",
    authorUsername: "alice",
    categories: ["DevOps", "Backend"],
    totalLikes: 41,
    averageRates: 4.4,
    daysAgo: 22,
  },
  {
    title: "Vector Search Fundamentals with Postgres",
    summary: "Storing embeddings alongside relational data using pgvector.",
    content: "Keeping vector columns in PostgreSQL lets you combine semantic similarity with SQL filters in a single query.",
    authorUsername: "alice",
    categories: ["AI & ML", "Backend"],
    totalLikes: 74,
    averageRates: 4.8,
    daysAgo: 23,
  },
  {
    title: "Building Your First Developer Portfolio",
    summary: "Highlighting real problem-solving over generic clone projects.",
    content: "Documenting architecture decisions, trade-offs, and measurable outcomes makes your portfolio stand out to hiring managers.",
    authorUsername: "bob",
    categories: ["Career"],
    totalLikes: 14,
    averageRates: 3.9,
    daysAgo: 24,
  },
  {
    title: "Morning Routines That Boost Engineering Focus",
    summary: "Simple habits to start your workday with clarity and momentum.",
    content: "Planning your top three tasks before checking messages helps preserve deep focus for complex engineering problems.",
    authorUsername: "sara",
    categories: ["Productivity", "Career"],
    totalLikes: 67,
    averageRates: 4.8,
    daysAgo: 25,
  },
  {
    title: "Writing Technical Docs People Actually Read",
    summary: "Structuring READMEs, ADRs, and runbooks for busy teammates.",
    content: "Lead with the problem statement, include copy-pasteable examples, and keep architecture decision records concise.",
    authorUsername: "sara",
    categories: ["Productivity", "Technology"],
    totalLikes: 54,
    averageRates: 4.7,
    daysAgo: 26,
  },
  {
    title: "Avoiding Burnout in Fast-Paced Product Teams",
    summary: "Setting healthy boundaries and sustainable delivery cadences.",
    content: "Predictable sprint scopes, clear ownership, and regular retrospectives keep teams shipping without exhausting engineers.",
    authorUsername: "sara",
    categories: ["Career", "Productivity"],
    totalLikes: 81,
    averageRates: 4.9,
    daysAgo: 27,
  },
  {
    title: "Async Communication Playbook for Remote Teams",
    summary: "Replacing unnecessary status meetings with crisp written updates.",
    content: "Well-structured async proposals let distributed engineers review context deeply and respond across time zones.",
    authorUsername: "sara",
    categories: ["Productivity", "Career"],
    totalLikes: 49,
    averageRates: 4.6,
    daysAgo: 28,
  },
  {
    title: "Mentoring Junior Developers Effectively",
    summary: "Coaching through code reviews, pairing, and guided autonomy.",
    content: "Asking open-ended questions during code reviews teaches architectural thinking far better than rewriting code yourself.",
    authorUsername: "sara",
    categories: ["Career"],
    totalLikes: 73,
    averageRates: 4.8,
    daysAgo: 29,
  },
  {
    title: "Kubernetes Health Probes Explained",
    summary: "Configuring liveness, readiness, and startup probes without false restarts.",
    content: "Separating liveness from readiness prevents cascading pod restarts during temporary downstream database slowdowns.",
    authorUsername: "reza",
    categories: ["DevOps", "Backend"],
    totalLikes: 64,
    averageRates: 4.7,
    daysAgo: 30,
  },
  {
    title: "Observability with OpenTelemetry in Node.js",
    summary: "Tracing HTTP requests, database queries, and background jobs end to end.",
    content: "Correlating structured logs with distributed trace IDs cuts mean time to resolution during production incidents.",
    authorUsername: "reza",
    categories: ["DevOps", "Backend"],
    totalLikes: 76,
    averageRates: 4.8,
    daysAgo: 31,
  },
  {
    title: "Rate Limiting Strategies for Public APIs",
    summary: "Token bucket, sliding window, and Redis-backed throttling patterns.",
    content: "Protecting upstream services requires per-tenant quotas, clear Retry-After headers, and graceful degradation.",
    authorUsername: "reza",
    categories: ["Backend", "Technology"],
    totalLikes: 58,
    averageRates: 4.6,
    daysAgo: 32,
  },
  {
    title: "CI/CD Pipelines with GitHub Actions",
    summary: "Caching dependencies, running parallel test shards, and safe deployments.",
    content: "Splitting lint, typecheck, and test jobs into cached parallel workflows keeps feedback loops under three minutes.",
    authorUsername: "reza",
    categories: ["DevOps", "Technology"],
    totalLikes: 45,
    averageRates: 4.5,
    daysAgo: 33,
  },
  {
    title: "Evaluating RAG Pipelines Beyond Vibes",
    summary: "Measuring retrieval recall, faithfulness, and answer relevance systematically.",
    content: "Building a curated golden dataset of queries and expected citations turns prompt tuning into a repeatable engineering loop.",
    authorUsername: "niloofar",
    categories: ["AI & ML", "Technology"],
    totalLikes: 92,
    averageRates: 4.9,
    daysAgo: 34,
  },
  {
    title: "Vector Search Indexing with pgvector",
    summary: "Choosing between HNSW and IVFFlat indexes in PostgreSQL.",
    content: "Understanding recall-latency trade-offs and memory budgets lets you run semantic search directly inside Postgres.",
    authorUsername: "niloofar",
    categories: ["AI & ML", "Backend"],
    totalLikes: 69,
    averageRates: 4.7,
    daysAgo: 35,
  },
  {
    title: "Fine-Tuning Small Language Models for Classification",
    summary: "When a focused 3B model beats a frontier API on cost and latency.",
    content: "Cleanly labeled domain examples and quantization unlock sub-50ms inference for routing and tagging tasks.",
    authorUsername: "niloofar",
    categories: ["AI & ML"],
    totalLikes: 55,
    averageRates: 4.6,
    daysAgo: 36,
  },
  {
    title: "Modern State Management in React Applications",
    summary: "Balancing server state caches with minimal client UI state.",
    content: "Keeping server data in a dedicated query cache eliminates most manual synchronization bugs in frontend apps.",
    authorUsername: "ali",
    categories: ["Frontend", "Technology"],
    totalLikes: 61,
    averageRates: 4.7,
    daysAgo: 37,
  },
  {
    title: "Micro-Interactions That Improve Perceived Speed",
    summary: "Optimistic updates, skeleton loaders, and subtle CSS transitions.",
    content: "Thoughtful feedback within 100 milliseconds makes web interfaces feel responsive even over high-latency networks.",
    authorUsername: "ali",
    categories: ["Design", "Frontend"],
    totalLikes: 47,
    averageRates: 4.5,
    daysAgo: 38,
  },
];

export async function seedDatabase(dataSource: DataSource): Promise<SeedResult> {
  const userRepo = dataSource.getRepository(Users);
  const profileRepo = dataSource.getRepository(Profile);
  const categoryRepo = dataSource.getRepository(Category);
  const blogRepo = dataSource.getRepository(Blogs);
  const blogCategoryRepo = dataSource.getRepository(BlogCategories);

  const result: SeedResult = {
    categoriesCreated: 0,
    authorsCreated: 0,
    profilesUpserted: 0,
    blogsCreated: 0,
  };

  // 1. Ensure Categories exist
  const categoriesMap = new Map<string, Category>();
  for (const name of SEED_CATEGORIES) {
    let category = await categoryRepo.findOne({ where: { name } });
    if (!category) {
      category = await categoryRepo.save(categoryRepo.create({ name }));
      result.categoriesCreated += 1;
    }
    categoriesMap.set(name, category);
  }

  // 2. Ensure Authors exist (required by Blogs.userId foreign key) and seed Profiles
  const defaultPasswordHash = await hashPassword("Password123!");
  const authorsData = [
    {
      username: "alice" as const,
      email: "alice@example.com",
      profile: {
        fname: "آلیس",
        lname: "جانسون",
        website: "https://alice.dev",
        bio: "مهندس بک‌اند و نویسنده تخصصی NestJS و PostgreSQL",
        avatar: "https://i.pravatar.cc/300?u=alice",
      },
    },
    {
      username: "bob" as const,
      email: "bob@example.com",
      profile: {
        fname: "باب",
        lname: "اسمیت",
        website: "https://bobsmith.io",
        bio: "طراح محصول و توسعه‌دهنده فرانت‌اند",
        avatar: "https://i.pravatar.cc/300?u=bob",
      },
    },
    {
      username: "sara" as const,
      email: "sara@example.com",
      profile: {
        fname: "سارا",
        lname: "احمدی",
        website: "https://saraahmadi.dev",
        bio: "نویسنده توسعه فردی، بهره‌وری و رهبری تیم‌های فنی",
        avatar: "https://i.pravatar.cc/300?u=sara",
      },
    },
    {
      username: "reza" as const,
      email: "reza@example.com",
      profile: {
        fname: "رضا",
        lname: "محمدی",
        website: "https://rezamohammadi.io",
        bio: "معمار سیستم‌های توزیع‌شده و متخصص DevOps",
        avatar: "https://i.pravatar.cc/300?u=reza",
      },
    },
    {
      username: "niloofar" as const,
      email: "niloofar@example.com",
      profile: {
        fname: "نیلوفر",
        lname: "کریمی",
        website: "https://niloofar.ai",
        bio: "پژوهشگر هوش مصنوعی و مهندس یادگیری ماشین",
        avatar: "https://i.pravatar.cc/300?u=niloofar",
      },
    },
    {
      username: "ali" as const,
      email: "ali@example.com",
      profile: {
        fname: "علی",
        lname: "رضایی",
        website: "https://alirezaei.dev",
        bio: "توسعه‌دهنده فرانت‌اند و طراح رابط کاربری",
        avatar: "https://i.pravatar.cc/300?u=ali",
      },
    },
  ];

  const authorsMap = new Map<AuthorUsername, Users>();
  for (const author of authorsData) {
    let user = await userRepo.findOne({ where: { email: author.email } });
    if (!user) {
      user = await userRepo.save(
        userRepo.create({
          username: author.username,
          email: author.email,
          hashedPassword: defaultPasswordHash,
        }),
      );
      result.authorsCreated += 1;
    }
    authorsMap.set(author.username, user);

    const existingProfile = await profileRepo.findOne({
      where: { userId: user.id },
    });
    if (!existingProfile) {
      await profileRepo.save(
        profileRepo.create({
          userId: user.id,
          ...author.profile,
        }),
      );
      result.profilesUpserted += 1;
    } else if (!existingProfile.avatar || !existingProfile.fname) {
      profileRepo.merge(existingProfile, author.profile);
      await profileRepo.save(existingProfile);
      result.profilesUpserted += 1;
    }
  }

  // Ensure mbadangiz profile is populated if that user exists
  const mbadangizUser = await userRepo.findOne({
    where: { username: "mbadangiz" },
  });
  if (mbadangizUser) {
    const mbadangizProfileData = {
      fname: "مهدی",
      lname: "بدانگیز",
      website: "https://github.com/mbadangiz",
      bio: "توسعه‌دهنده فول‌استک و علاقه‌مند به معماری نرم‌افزار",
      avatar: "https://i.pravatar.cc/300?u=mbadangiz",
    };
    const existingProfile = await profileRepo.findOne({
      where: { userId: mbadangizUser.id },
    });
    if (!existingProfile) {
      await profileRepo.save(
        profileRepo.create({
          userId: mbadangizUser.id,
          ...mbadangizProfileData,
        }),
      );
      result.profilesUpserted += 1;
    } else if (!existingProfile.avatar || !existingProfile.fname) {
      profileRepo.merge(existingProfile, mbadangizProfileData);
      await profileRepo.save(existingProfile);
      result.profilesUpserted += 1;
    }
  }

  // 3. Seed 24 Blog Posts
  const now = Date.now();
  for (const [index, item] of SEED_BLOGS.entries()) {
    const author = authorsMap.get(item.authorUsername)!;
    const imageSeed = `blog-${index + 1}`;
    const thumbnail = `https://picsum.photos/seed/${imageSeed}/600/400`;
    const images = `https://picsum.photos/seed/${imageSeed}/1200/630`;

    let blog = await blogRepo.findOne({
      where: { title: item.title, userId: author.id },
    });

    if (!blog) {
      const createdAt = new Date(now - item.daysAgo * 24 * 60 * 60 * 1000);
      blog = await blogRepo.save(
        blogRepo.create({
          userId: author.id,
          title: item.title,
          summary: item.summary,
          content: item.content,
          totalLikes: item.totalLikes,
          averageRates: item.averageRates,
          thumbnail,
          images,
          createdAt,
          updatedAt: createdAt,
        }),
      );
      result.blogsCreated += 1;
    } else if (!blog.thumbnail || !blog.images) {
      blog.thumbnail = blog.thumbnail ?? thumbnail;
      blog.images = blog.images ?? images;
      await blogRepo.save(blog);
    }

    for (const catName of item.categories) {
      const category = categoriesMap.get(catName);
      if (!category) continue;

      const existingLink = await blogCategoryRepo.findOne({
        where: { blogId: blog.id, categoryId: category.id },
      });
      if (!existingLink) {
        await blogCategoryRepo.save(
          blogCategoryRepo.create({
            blogId: blog.id,
            categoryId: category.id,
          }),
        );
      }
    }
  }

  return result;
}

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SeedService.name);

  constructor(private readonly dataSource: DataSource) {}

  async onApplicationBootstrap(): Promise<void> {
    if (process.env.AUTO_SEED !== "true") {
      return;
    }

    try {
      const result = await seedDatabase(this.dataSource);
      this.logger.log(
        `Auto-seed completed: ${result.categoriesCreated} categories, ${result.authorsCreated} authors, ${result.profilesUpserted} profiles, ${result.blogsCreated} blogs created`,
      );
    } catch (error) {
      this.logger.error(
        "Auto-seed failed",
        error instanceof Error ? error.stack : String(error),
      );
    }
  }

  async run(): Promise<SeedResult> {
    return seedDatabase(this.dataSource);
  }
}
