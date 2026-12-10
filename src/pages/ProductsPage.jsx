import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { Link, useNavigate, useParams } from "react-router-dom";
import { CiLocationArrow1 } from "react-icons/ci";
import { FaGithub } from "react-icons/fa";
import { projects } from "../data/projects.js";
import usePrefersReducedMotion from "../hooks/usePrefersReducedMotion.js";
import "./ProductsPage.css";

const clearTransitionClones = () => {
  if (typeof document === "undefined") return;
  document
    .querySelectorAll(".project-transition-clone")
    .forEach((el) => el.remove());
};

/* ─── Interactive Showcase Project Card ─────────────────────────────────────── */
function ProjectCard({ project }) {
  const isLive = project.status === "Live";
  const navigate = useNavigate();
  const isTouchDevice =
    window.matchMedia("(pointer: coarse)").matches ||
    navigator.maxTouchPoints > 0;

  const openProject = (event) => {
    event.preventDefault();
    const destination = project.path;

    if (isTouchDevice) {
      const cardImage = event.currentTarget.querySelector(".project-card__img");
      if (!cardImage) {
        navigate(destination);
        return;
      }

      clearTransitionClones();
      const bounds = cardImage.getBoundingClientRect();
      sessionStorage.setItem(
        "project-card-transition",
        JSON.stringify({
          projectId: project.id,
          rect: bounds.toJSON(),
          src: project.image,
        }),
      );

      const clone = cardImage.cloneNode();
      clone.className = "project-transition-clone";
      Object.assign(clone.style, {
        position: "fixed",
        zIndex: "9999",
        left: `${bounds.left}px`,
        top: `${bounds.top}px`,
        width: `${bounds.width}px`,
        height: `${bounds.height}px`,
        borderRadius:
          getComputedStyle(cardImage.parentElement).borderRadius || "0",
        objectFit: "cover",
        pointerEvents: "none",
      });
      document.body.appendChild(clone);

      gsap
        .timeline({
          defaults: { ease: "expo.inOut" },
          onComplete: () => {
            navigate(destination);
            window.requestAnimationFrame(() => {
              window.requestAnimationFrame(() => {
                clearTransitionClones();
              });
            });
          },
        })
        .to(
          clone,
          {
            left: 0,
            top: 0,
            width: window.innerWidth,
            height: window.innerHeight,
            borderRadius: 0,
            duration: 0.75,
            opacity: 0.99,
          },
          0,
        )
        .to(clone, {
          scale: 1.012,
          duration: 0.18,
          ease: "power1.out",
          yoyo: true,
          repeat: 1,
        });
      return;
    }

    if (!document.startViewTransition) {
      navigate(destination);
      return;
    }

    document.startViewTransition(() => navigate(destination));
  };

  return (
    <Link
      to={project.path}
      className={`project-card project-card--${project.id}`}
      aria-label={`View ${project.name} project details`}
      onClick={openProject}
    >
      {/* Light RGB Animated Border on hover (active for this specific card only) */}
      <span className="project-card__rgb-border" aria-hidden="true" />

      {/* 1. Preview Image Area (~58% height, standardized mockup scales) */}
      <div className="project-card-image">
        <div className="project-card-image__container">
          <img
            src={project.image}
            alt={project.alt || project.name}
            className="project-card__img"
            style={{
              viewTransitionName: `project-image-${project.id}`,
              objectFit: project.cardImageFit || "cover",
            }}
            loading="eager"
            decoding="async"
          />
        </div>
        <div className="project-card__overlay" aria-hidden="true" />

        {/* Floating Status & Category Badges */}
        <div className="project-card__tag-wrap">
          <span className="project-card__status-pill">
            <span
              className={`project-card__status-dot ${
                isLive
                  ? "project-card__status-dot--live"
                  : "project-card__status-dot--dev"
              }`}
            />
            {project.status}
          </span>
        </div>
      </div>

      {/* 2. Content Area (~42% height, p-6 padding) */}
      <div className="project-card-body">
        <div>
          <p className="project-card__category">{project.category}</p>
          <div className="project-card__title-row">
            <h2 className="project-card__name">{project.name}</h2>
            <span className="project-card__arrow" aria-hidden="true">
              <CiLocationArrow1 className="project-card__arrow-icon" />
            </span>
          </div>
        </div>
        <p className="project-card__desc">{project.description}</p>
      </div>
    </Link>
  );
}

/* ─── Project Detail View ───────────────────────────────────────────────────── */
function ProjectDetail({ project, onBack }) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <main className="project-detail">
      <section
        className="project-detail__hero"
        aria-labelledby="project-detail-title"
      >
        <img
          className="project-detail__image"
          src={project.image}
          alt={project.alt || project.name}
          style={{ viewTransitionName: `project-image-${project.id}` }}
          loading="eager"
        />
        <div className="project-detail__image-shade" aria-hidden="true" />
        <div className="project-detail__hero-title">
          <p className="project-detail__status">
            <span className="project-detail__status-dot" />
            {project.status}
          </p>
          <h1 id="project-detail-title">{project.name}</h1>
          {project.tagline && (
            <p className="project-detail__tagline">{project.tagline}</p>
          )}
        </div>
        <button
          className="project-detail__back"
          type="button"
          onClick={onBack}
          aria-label="Back to products"
        >
          <span aria-hidden="true">←</span>
        </button>
      </section>

      <section className="project-detail__content">
        <div className="project-detail__lead">
          <p className="project-detail__eyebrow">THE PROJECT</p>
          <p className="project-detail__description">{project.description}</p>
        </div>

        {project.repositoryUrl !== undefined && (
          <section
            className="project-detail__repository"
            aria-labelledby="repository-title"
          >
            <div>
              <p className="project-detail__eyebrow">GITHUB PROJECT</p>
              <h2 id="repository-title">Get {project.name}</h2>
              <p>Explore the project and access its repository on GitHub.</p>
            </div>
            {project.repositoryUrl ? (
              <a
                className="project-detail__github-link"
                href={project.repositoryUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Explore ${project.name} on GitHub (opens in a new tab)`}
              >
                <FaGithub aria-hidden="true" />
                View on GitHub
              </a>
            ) : (
              <button
                className="project-detail__github-link"
                type="button"
                disabled
                aria-describedby="repository-link-status"
              >
                <FaGithub aria-hidden="true" />
                View on GitHub
              </button>
            )}
            {!project.repositoryUrl && (
              <p
                className="project-detail__repository-status"
                id="repository-link-status"
              >
                The repository link will be available here once configured.
              </p>
            )}
          </section>
        )}

        <div className="project-detail__information">
          {project.detailSections.map((section) => (
            <article className="project-detail__block" key={section.eyebrow}>
              <p className="project-detail__eyebrow">{section.eyebrow}</p>
              {section.text && <p>{section.text}</p>}
              {section.items && (
                <ul>
                  {section.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
              {section.link && (
                <a
                  className="project-detail__live-link"
                  href={section.link}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Visit {project.name}{" "}
                  <CiLocationArrow1
                    className="project-detail__arrow-icon"
                    aria-hidden="true"
                  />
                </a>
              )}
            </article>
          ))}
        </div>
      </section>

      <footer className="project-detail__footer">
        <span>CODE BOOK</span>
      </footer>
    </main>
  );
}

/* ─── Main Products / Projects Page ─────────────────────────────────────────── */
export default function ProductsPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const trackRef = useRef(null);
  const stickyRef = useRef(null);
  const panelRefs = useRef([]);
  const prefersReducedMotion = usePrefersReducedMotion();
  const activeProject = projects.find((p) => p.id === projectId);

  // Global browser history / popstate cleanup for transition clones
  useEffect(() => {
    const handlePopState = () => {
      clearTransitionClones();
      sessionStorage.removeItem("project-card-transition");
    };
    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
      clearTransitionClones();
    };
  }, []);

  // Always reset scroll to the very top when entering or switching views
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    if (document.documentElement) document.documentElement.scrollTop = 0;
    if (document.body) document.body.scrollTop = 0;
  }, [projectId]);

  // Scroll-scrubbed sticky 3D fly-through animation (2 boxes per appearance on desktop, 1 on mobile)
  useEffect(() => {
    if (activeProject) return undefined;

    const track = trackRef.current;
    const sticky = stickyRef.current;
    const panels = panelRefs.current.filter(Boolean);
    if (!track || !sticky || !panels.length) return undefined;

    const clearPanelStyles = () => {
      track.style.removeProperty("--fly-groups");
      panels.forEach((panel) => {
        panel.style.gridColumn = "";
        panel.style.gridRow = "";
        panel.style.transform = "";
        panel.style.opacity = "";
        panel.style.zIndex = "";
        panel.style.pointerEvents = "";
        panel.style.removeProperty("--panel-dim");
      });
    };

    if (prefersReducedMotion) {
      clearPanelStyles();
      return undefined;
    }

    let rafId = 0;
    let isTicking = false;
    let snapTimer = 0;
    let wheelSnapTimer = 0;
    let isSnapping = false;

    const getGroupPosition = () => {
      const isMobile = window.innerWidth <= 820;
      const groupSize = isMobile ? 1 : 2;
      const totalGroups = Math.ceil(panels.length / groupSize);
      const totalTransitions = Math.max(totalGroups - 1, 1);
      const trackRect = track.getBoundingClientRect();
      const scrollRange = Math.max(
        track.offsetHeight - sticky.offsetHeight,
        1,
      );
      const rawProgress = Math.max(
        0,
        Math.min(1, -trackRect.top / scrollRange),
      );

      return {
        totalGroups,
        totalTransitions,
        activeGroup:
          totalGroups > 1
            ? Math.round(rawProgress * totalTransitions)
            : 0,
      };
    };

    const snapToGroup = (groupIndex, behavior = "smooth") => {
      const { totalGroups, totalTransitions } = getGroupPosition();
      const clampedGroup = Math.max(
        0,
        Math.min(totalGroups - 1, groupIndex),
      );
      const trackTop =
        window.scrollY + track.getBoundingClientRect().top;
      const scrollRange = Math.max(
        track.offsetHeight - sticky.offsetHeight,
        0,
      );
      const ratio =
        totalGroups > 1 ? clampedGroup / totalTransitions : 0;

      isSnapping = true;
      window.scrollTo({
        top: trackTop + scrollRange * ratio,
        behavior,
      });

      window.clearTimeout(wheelSnapTimer);
      wheelSnapTimer = window.setTimeout(() => {
        isSnapping = false;
      }, 650);
    };

    const snapToNearestGroup = () => {
      if (isSnapping) return;
      const { activeGroup } = getGroupPosition();
      snapToGroup(activeGroup);
    };

    const updateFlyThrough = () => {
      isTicking = false;
      const isMobile = window.innerWidth <= 820;
      const groupSize = isMobile ? 1 : 2;
      const totalGroups = Math.ceil(panels.length / groupSize);
      const totalTransitions = Math.max(totalGroups - 1, 1);
      track.style.setProperty("--fly-groups", String(totalGroups));

      const trackRect = track.getBoundingClientRect();
      const scrollRange = Math.max(track.offsetHeight - sticky.offsetHeight, 1);
      const rawProgress = Math.max(
        0,
        Math.min(1, -trackRect.top / scrollRange),
      );
      const activeFloat = totalGroups > 1 ? rawProgress * totalTransitions : 0;
      const peekShift = sticky.clientHeight < 740 ? 88 : 112;

      for (let i = 0; i < panels.length; i += 1) {
        const panel = panels[i];
        const groupIndex = Math.floor(i / groupSize);
        const colIndex = isMobile ? 1 : (i % 2) + 1;
        panel.style.gridRow = "1";
        panel.style.gridColumn = String(colIndex);

        const delta = groupIndex - activeFloat;

        let scale;
        let translateY;
        let translateZ;
        let opacity;
        let dim = 0;

        if (delta >= 0) {
          if (delta <= 1) {
            // Incoming boxes: peek slightly above active row, scale 0.86 -> 1, move forward on Z
            scale = 1 - 0.14 * delta;
            translateY = -peekShift * delta;
            translateZ = -140 * delta;
            opacity = delta <= 0.42 ? 1 : 1 - 0.25 * ((delta - 0.42) / 0.58);
          } else if (delta <= 1.55) {
            const fadeT = (delta - 1) / 0.55;
            scale = 0.86 - 0.08 * fadeT;
            translateY = -(peekShift + 24 * fadeT);
            translateZ = -140 - 90 * fadeT;
            opacity = 0.75 * (1 - fadeT);
          } else {
            scale = 0.78;
            translateY = -(peekShift + 24);
            translateZ = -230;
            opacity = 0;
          }
        } else {
          // Outgoing active boxes yield: recede, scale down to ~0.92, dim, and fade out cleanly
          const u = Math.min(1, -delta);
          scale = 1 - 0.08 * u;
          translateY = 24 * u;
          translateZ = -180 * u;
          opacity = Math.max(0, 1 - u / 0.75);
          dim = 0.65 * u;
        }

        panel.style.transform = `translate3d(0, ${translateY.toFixed(1)}px, ${translateZ.toFixed(1)}px) scale(${scale.toFixed(4)})`;
        panel.style.opacity = opacity.toFixed(3);
        panel.style.zIndex = String(Math.round(250 + translateZ));
        panel.style.pointerEvents = Math.abs(delta) < 0.48 ? "auto" : "none";
        panel.style.setProperty("--panel-dim", dim.toFixed(3));
      }
    };

    const scheduleUpdate = () => {
      if (isTicking) return;
      isTicking = true;
      rafId = window.requestAnimationFrame(updateFlyThrough);
    };

    const handleScroll = () => {
      scheduleUpdate();
      if (isSnapping) return;

      window.clearTimeout(snapTimer);
      snapTimer = window.setTimeout(() => {
        const trackRect = track.getBoundingClientRect();
        const stickyRect = sticky.getBoundingClientRect();
        const isInsideTrack =
          trackRect.top <= 2 &&
          trackRect.bottom >= stickyRect.height - 2;
        if (isInsideTrack) snapToNearestGroup();
      }, 160);
    };

    const handleWheel = (event) => {
      if (event.ctrlKey || event.metaKey || isSnapping) return;

      const trackRect = track.getBoundingClientRect();
      const stickyRect = sticky.getBoundingClientRect();
      const isInsideTrack =
        trackRect.top <= 2 &&
        trackRect.bottom >= stickyRect.height - 2;
      if (!isInsideTrack || Math.abs(event.deltaY) < 1) return;

      const { activeGroup, totalGroups } = getGroupPosition();
      const direction = event.deltaY > 0 ? 1 : -1;
      const targetGroup = activeGroup + direction;

      if (targetGroup < 0 || targetGroup >= totalGroups) return;

      event.preventDefault();
      snapToGroup(targetGroup);
      window.clearTimeout(snapTimer);
    };

    const handleKeyDown = (event) => {
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement ||
        event.target instanceof HTMLSelectElement
      ) return;

      const nextKeys = ["ArrowDown", "PageDown", " "];
      const previousKeys = ["ArrowUp", "PageUp"];
      if (!nextKeys.includes(event.key) && !previousKeys.includes(event.key)) {
        return;
      }

      const trackRect = track.getBoundingClientRect();
      const stickyRect = sticky.getBoundingClientRect();
      const isInsideTrack =
        trackRect.top <= 2 &&
        trackRect.bottom >= stickyRect.height - 2;
      if (!isInsideTrack) return;

      const { activeGroup, totalGroups } = getGroupPosition();
      const direction = nextKeys.includes(event.key) ? 1 : -1;
      const targetGroup = activeGroup + direction;
      if (targetGroup < 0 || targetGroup >= totalGroups) return;

      event.preventDefault();
      snapToGroup(targetGroup);
    };

    updateFlyThrough();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(snapTimer);
      window.clearTimeout(wheelSnapTimer);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [activeProject, prefersReducedMotion]);

  const scrollToProject = (index) => {
    if (prefersReducedMotion || !trackRef.current || !stickyRef.current) return;
    const groupSize = window.innerWidth <= 820 ? 1 : 2;
    const totalGroups = Math.ceil(projects.length / groupSize);
    const totalTransitions = Math.max(totalGroups - 1, 1);
    const groupIndex = Math.floor(index / groupSize);
    const trackTop =
      window.scrollY + trackRef.current.getBoundingClientRect().top;
    const scrollRange = Math.max(
      trackRef.current.offsetHeight - stickyRef.current.offsetHeight,
      0,
    );
    const ratio = totalGroups > 1 ? groupIndex / totalTransitions : 0;
    window.scrollTo({
      top: trackTop + scrollRange * ratio,
      behavior: "instant",
    });
  };

  // Set document title
  useEffect(() => {
    if (activeProject) {
      document.title = `${activeProject.name} | CODEBOOK`;
    } else {
      document.title = "Products | CODEBOOK";
    }
  }, [activeProject]);

  const handleBack = () => {
    const transition = JSON.parse(
      sessionStorage.getItem("project-card-transition") || "null",
    );
    const isTouchDevice =
      window.matchMedia("(pointer: coarse)").matches ||
      navigator.maxTouchPoints > 0;

    if (isTouchDevice && transition?.rect) {
      const detailImage = document.querySelector(".project-detail__image");
      if (!detailImage) {
        clearTransitionClones();
        sessionStorage.removeItem("project-card-transition");
        navigate("/products");
        return;
      }

      clearTransitionClones();
      const clone = detailImage.cloneNode();
      clone.className = "project-transition-clone";
      const bounds = detailImage.getBoundingClientRect();

      Object.assign(clone.style, {
        position: "fixed",
        zIndex: "9999",
        left: `${bounds.left}px`,
        top: `${bounds.top}px`,
        width: `${bounds.width}px`,
        height: `${bounds.height}px`,
        objectFit: "cover",
        pointerEvents: "none",
      });
      document.body.appendChild(clone);

      gsap
        .timeline({
          defaults: { ease: "expo.inOut" },
          onStart: () => {
            navigate("/products");
          },
          onComplete: () => {
            window.requestAnimationFrame(() => {
              clearTransitionClones();
              sessionStorage.removeItem("project-card-transition");
            });
          },
        })
        .to(
          clone,
          {
            left: transition.rect.left,
            top: transition.rect.top,
            width: transition.rect.width,
            height: transition.rect.height,
            borderRadius: "1.25rem",
            duration: 0.75,
          },
          0,
        )
        .to(clone, {
          opacity: 0.96,
          duration: 0.12,
          ease: "power1.out",
        });
      return;
    }

    clearTransitionClones();
    sessionStorage.removeItem("project-card-transition");

    if (!document.startViewTransition) {
      navigate("/products");
      return;
    }

    document.startViewTransition(() => navigate("/products"));
  };

  if (activeProject) {
    return <ProjectDetail project={activeProject} onBack={handleBack} />;
  }

  return (
    <main className="projects-page">
      {/* Background ambient lighting */}
      <div className="projects-page__ambient" aria-hidden="true" />

      <section className="projects-gallery">
        <div
          className="projects-flythrough-track"
          ref={trackRef}
          style={{ "--fly-groups": Math.ceil(projects.length / 2) }}
        >
          <div className="projects-flythrough-sticky" ref={stickyRef}>
            {/* Header */}
            <header className="projects-header">
              <div className="projects-header__top">
                <h1 className="projects-header__title">PRODUCTS</h1>
              </div>
            </header>

            {/* Scroll-Scrubbed 3D Fly-Through Showcase */}
            <div className="projects-flythrough-stage-wrap">
              <div className="projects-grid projects-flythrough-stage">
                {projects.map((project, index) => (
                  <div
                    className={`project-panel-wrapper project-panel-wrapper--${project.id}`}
                    key={project.id}
                    ref={(el) => {
                      panelRefs.current[index] = el;
                    }}
                    onFocus={() => scrollToProject(index)}
                  >
                    <ProjectCard project={project} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="projects-footer">
        <span>CODE BOOK</span>
      </footer>
    </main>
  );
}
