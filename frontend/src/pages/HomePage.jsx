import { memo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  CheckCircle2,
  Code2,
  Cpu,
  Database,
  FileCode2,
  GitCompare,
  Layers,
  SearchCheck,
  ShieldCheck,
  Sparkles,
  Terminal,
  Wrench,
} from 'lucide-react';
import HomeBackground from '../components/HomeBackground';
import { useInView } from '../hooks/useInView';
import { preloadAnalyzeRoute } from '../utils/preload';

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Submit Your Code',
    description: 'Users submit source code and error messages.',
    icon: FileCode2,
  },
  {
    step: '02',
    title: 'Intelligent Analysis',
    description:
      'The AI system analyzes the error and identifies potential problems.',
    icon: SearchCheck,
  },
  {
    step: '03',
    title: 'Knowledge Retrieval',
    description:
      'RAG retrieves relevant documentation and similar bug solutions.',
    icon: Database,
  },
  {
    step: '04',
    title: 'Generate Solutions',
    description:
      'The AI generates root cause analysis, explanations and corrected code.',
    icon: Wrench,
  },
];

const CORE_TECHNOLOGIES = [
  {
    title: 'Generative AI',
    description:
      'Generate intelligent bug explanations, root cause analysis and corrected code suggestions.',
    icon: Sparkles,
    accent: 'from-indigo-500 to-sky-500',
  },
  {
    title: 'Retrieval-Augmented Generation',
    description:
      'Retrieve relevant documentation and previously solved bugs to provide context-aware solutions.',
    icon: Layers,
    accent: 'from-sky-500 to-cyan-400',
  },
  {
    title: 'Fine-Tuning',
    description:
      'Adapt pre-trained language models using LoRA and QLoRA for specialized software bug analysis.',
    icon: Cpu,
    accent: 'from-blue-600 to-indigo-500',
  },
];

const KEY_FEATURES = [
  {
    title: 'Intelligent Bug Detection',
    description:
      'Automatically classify logic errors, null references, boundary bugs, and runtime exceptions.',
    icon: Bot,
  },
  {
    title: 'Root Cause Analysis',
    description:
      'Pinpoint the exact failing condition or expression instead of wading through noisy stack traces.',
    icon: Terminal,
  },
  {
    title: 'Corrected Code Suggestions',
    description:
      'Inspect clean, ready-to-copy fixes inside a read-only Monaco code editor.',
    icon: CheckCircle2,
  },
  {
    title: 'Multi-Language Support',
    description:
      'Analyze bugs seamlessly across Python, JavaScript, and Java with syntax-aware highlighting.',
    icon: Code2,
  },
  {
    title: 'Similar Bug Retrieval',
    description:
      'Review comparable historical defects and proven remediation patterns alongside your report.',
    icon: GitCompare,
  },
  {
    title: 'Prevention Recommendations',
    description:
      'Receive practical coding safeguards and defensive patterns to keep regressions from returning.',
    icon: ShieldCheck,
  },
];

/**
 * Cinematic landing page at route "/" over the sharp full-bleed background image.
 * Uses GPU-composited transform/opacity cards and IntersectionObserver-paused hero animations.
 */
const HomePage = memo(function HomePage({ isDark }) {
  const [heroRef, heroInView] = useInView('120px');

  const scrollToFeatures = useCallback(() => {
    const el = document.getElementById('features');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  return (
    <main className="relative bg-transparent">
      <HomeBackground isDark={isDark} />
      {/* ================================================================
          HERO SECTION
          ================================================================ */}
      <section
        ref={heroRef}
        aria-label="Hero"
        className={`relative flex min-h-[calc(100vh-6rem)] flex-col items-center justify-center px-4 py-12 text-center sm:px-6 lg:px-8 ${
          heroInView ? '' : 'pause-animation'
        }`}
      >
        <div
          className="relative mx-auto max-w-3xl rounded-3xl px-4 py-8 sm:px-8 sm:py-10"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(3, 10, 18, 0.34) 0%, rgba(3, 10, 18, 0) 72%)',
          }}
        >
          <div className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-4 py-1.5 text-xs font-semibold tracking-widest text-white shadow-xs dark:border-sky-400/30 dark:bg-slate-900/75 dark:text-sky-300">
            <span className="h-1.5 w-1.5 rounded-full bg-sky-300 dark:bg-sky-400" />
            AI-POWERED SOFTWARE DEBUGGING
          </div>

          <h1 className="animate-fade-up-delay-1 mt-6 text-4xl font-bold tracking-tight text-white drop-shadow-[0_2px_24px_rgba(0,20,30,0.45)] sm:text-6xl lg:text-7xl dark:text-white dark:drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)]">
            Debug Smarter.
            <span className="mt-1 block bg-gradient-to-r from-sky-300 via-cyan-200 to-indigo-300 bg-clip-text text-transparent dark:from-sky-300 dark:via-indigo-200 dark:to-cyan-200">
              Build Better.
            </span>
          </h1>

          <p className="animate-fade-up-delay-2 mx-auto mt-6 max-w-2xl text-base font-normal leading-relaxed text-slate-100 drop-shadow-[0_2px_24px_rgba(0,20,30,0.45)] sm:text-lg dark:font-normal dark:text-slate-100 dark:drop-shadow-[0_2px_14px_rgba(0,0,0,0.7)]">
            An intelligent software bug analysis platform powered by Generative
            AI, Retrieval-Augmented Generation and Fine-Tuned Language Models.
            Understand errors, discover root causes and find smarter solutions.
          </p>

          <div className="animate-fade-up-delay-3 mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              to="/analyze"
              onMouseEnter={preloadAnalyzeRoute}
              onFocus={preloadAnalyzeRoute}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 transition-transform duration-200 will-change-transform hover:-translate-y-0.5 hover:from-indigo-500 hover:to-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:ring-offset-2 sm:w-auto dark:focus:ring-offset-slate-950"
            >
              <span>Start Analyzing</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>

            <button
              type="button"
              onClick={scrollToFeatures}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/15 px-6 py-3 text-sm font-semibold text-white shadow-xs transition-[transform,background-color] duration-200 will-change-transform hover:-translate-y-0.5 hover:bg-white/25 focus:outline-none focus:ring-2 focus:ring-white/40 sm:w-auto dark:border-white/20 dark:bg-slate-900/70 dark:text-white dark:hover:bg-slate-900/85"
            >
              <span>Explore Features</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* ================================================================
          SECTION 1: ABOUT BUGSENSE AI
          ================================================================ */}
      <section
        id="about"
        aria-labelledby="about-heading"
        className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
      >
        <div className="gpu-glass-card rounded-3xl p-6 sm:p-8 lg:p-12">
          <div className="mx-auto max-w-3xl text-center">
            <span className="text-xs font-semibold uppercase tracking-widest text-indigo-700 dark:text-sky-400">
              About BugSense AI
            </span>
            <h2
              id="about-heading"
              className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
            >
              Understand Every Bug. Find Every Solution.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-700 sm:text-lg dark:text-slate-200">
              BugSense AI helps developers understand software errors, identify
              root causes and discover intelligent solutions using modern
              artificial intelligence technologies.
            </p>
          </div>
        </div>
      </section>

      {/* ================================================================
          SECTION 2: HOW IT WORKS
          ================================================================ */}
      <section
        id="how-it-works"
        aria-labelledby="how-it-works-heading"
        className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
      >
        <div className="mb-12 text-center">
          <div className="gpu-glass-card inline-block rounded-2xl px-5 py-3 sm:px-8 sm:py-4 dark:border-transparent dark:bg-transparent dark:bg-none dark:shadow-none">
            <span className="text-xs font-semibold uppercase tracking-widest text-indigo-700 dark:text-sky-400">
              Workflow
            </span>
            <h2
              id="how-it-works-heading"
              className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
            >
              From Error to Solution
            </h2>
          </div>
        </div>

        <div className="relative grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS_STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="gpu-interactive-card group flex flex-col rounded-2xl p-5 sm:p-6"
              >
                {idx < HOW_IT_WORKS_STEPS.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-4 top-1/2 z-10 hidden -translate-y-1/2 text-indigo-600/80 lg:block dark:text-sky-400/80"
                  >
                    <ArrowRight className="h-5 w-5" />
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600/15 to-sky-500/15 text-indigo-700 ring-1 ring-indigo-500/25 transition-transform duration-300 group-hover:scale-105 dark:from-indigo-500/25 dark:to-sky-400/25 dark:text-sky-300 dark:ring-sky-400/35">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-xs font-bold tracking-wider text-slate-600 dark:text-slate-400">
                    STEP {item.step}
                  </span>
                </div>

                <h3 className="mt-5 text-base font-semibold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================================================================
          SECTION 3: CORE TECHNOLOGIES
          ================================================================ */}
      <section
        id="technologies"
        aria-labelledby="technologies-heading"
        className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
      >
        <div className="mb-12 text-center">
          <div className="gpu-glass-card inline-block rounded-2xl px-5 py-3 sm:px-8 sm:py-4 dark:border-transparent dark:bg-transparent dark:bg-none dark:shadow-none">
            <span className="text-xs font-semibold uppercase tracking-widest text-indigo-700 dark:text-sky-400">
              Architecture
            </span>
            <h2
              id="technologies-heading"
              className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
            >
              Powered by Advanced AI Technologies
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-3">
          {CORE_TECHNOLOGIES.map((tech) => {
            const Icon = tech.icon;
            return (
              <div
                key={tech.title}
                className="gpu-interactive-card group rounded-2xl p-5 sm:p-6"
              >
                <div
                  className={`inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${tech.accent} text-white shadow-md shadow-indigo-500/25 transition-transform duration-300 group-hover:scale-105`}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-5 text-lg font-semibold text-slate-900 dark:text-white">
                  {tech.title}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {tech.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================================================================
          SECTION 4: KEY FEATURES
          ================================================================ */}
      <section
        id="features"
        aria-labelledby="features-heading"
        className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
      >
        <div className="mb-12 text-center">
          <div className="gpu-glass-card inline-block rounded-2xl px-5 py-3 sm:px-8 sm:py-4 dark:border-transparent dark:bg-transparent dark:bg-none dark:shadow-none">
            <span className="text-xs font-semibold uppercase tracking-widest text-indigo-700 dark:text-sky-400">
              Capabilities
            </span>
            <h2
              id="features-heading"
              className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
            >
              Everything You Need to Debug Smarter
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {KEY_FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="gpu-interactive-card group rounded-2xl p-5 sm:p-6"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600/15 text-indigo-700 transition-colors group-hover:bg-indigo-600 group-hover:text-white dark:bg-sky-400/15 dark:text-sky-300 dark:group-hover:bg-sky-500 dark:group-hover:text-white">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
                  {feature.title}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================================================================
          SECTION 5: FINAL CALL TO ACTION
          ================================================================ */}
      <section
        aria-labelledby="final-cta-heading"
        className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8"
      >
        <div className="gpu-glass-card relative overflow-hidden rounded-3xl px-6 py-12 text-center sm:px-12 sm:py-16">
          <div className="mx-auto max-w-2xl">
            <h2
              id="final-cta-heading"
              className="text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
            >
              Ready to Fix Bugs Smarter?
            </h2>
            <p className="mt-4 text-base text-slate-700 sm:text-lg dark:text-slate-200">
              Turn complex errors into clear solutions with BugSense AI.
            </p>
            <div className="mt-8">
              <Link
                to="/analyze"
                onMouseEnter={preloadAnalyzeRoute}
                onFocus={preloadAnalyzeRoute}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition-transform duration-200 will-change-transform hover:-translate-y-0.5 hover:from-indigo-500 hover:to-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
              >
                <span>Analyze Your First Bug</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
});

export default HomePage;
