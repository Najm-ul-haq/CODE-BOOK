import React, { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import Hero from "../components/Hero.jsx";
import Services from "../components/Services.jsx";
import Contact from "../components/DeviceMockupContact.jsx";
import usePrefersReducedMotion from "../hooks/usePrefersReducedMotion.js";
import "./HomePage.css";

const clamp01 = (value) => Math.max(0, Math.min(1, value));
const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

export default function HomePage() {
  const { hash } = useLocation();
  const stageRef = useRef(null);
  const stickyRef = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const [servicesEntered, setServicesEntered] = useState(
    () => prefersReducedMotion,
  );
  const servicesEnteredRef = useRef(prefersReducedMotion);
  const holdStateRef = useRef("passed"); // "before" | "holding" | "passed"
  const bypassHoldUntilRef = useRef(0);

  useEffect(() => {
    document.title = "CODEBOOK";
    document.documentElement.classList.add("landing-page-active");
    return () =>
      document.documentElement.classList.remove("landing-page-active");
  }, []);

  useEffect(() => {
    if (!hash) return;
    if (hash === "#contact") {
      bypassHoldUntilRef.current = performance.now() + 2000;
      holdStateRef.current = "passed";
    }
    const target = document.getElementById(hash.slice(1));
    if (target) {
      if (hash === "#contact" && !prefersReducedMotion) {
        window.requestAnimationFrame(() => {
          const contactRect = target.getBoundingClientRect();
          const contactTop = window.scrollY + contactRect.top;
          const settledOffset =
            contactTop + Math.max(target.offsetHeight - window.innerHeight, 0);
          window.scrollTo({
            top: settledOffset,
            behavior: "instant",
          });
        });
        return;
      }
      target.scrollIntoView({
        behavior: prefersReducedMotion ? "instant" : "smooth",
      });
    }
  }, [hash, prefersReducedMotion]);

  useEffect(() => {
    const stage = stageRef.current;
    const sticky = stickyRef.current;
    if (!stage || !sticky) return undefined;

    if (prefersReducedMotion) {
      sticky.style.removeProperty("--hero-title-opacity");
      sticky.style.removeProperty("--hero-title-y");
      sticky.style.removeProperty("--hero-particles-opacity");
      sticky.style.removeProperty("--hero-zoom");
      sticky.style.removeProperty("--curtain-y");
      sticky.style.removeProperty("--services-heading-opacity");
      sticky.style.removeProperty("--services-heading-scale");
      holdStateRef.current = "passed";
      servicesEnteredRef.current = true;
      setServicesEntered(true);
      return undefined;
    }

    const HOLD_COOLDOWN_MS = 300;
    const GESTURE_GAP_MS = 140;
    const ACCUMULATED_EXIT_PX = 360;
    const JITTER_THRESHOLD_PX = 4;

    let rafId = 0;
    let isTicking = false;
    let currentProgress = 0;
    let holdEnteredAt = 0;
    let lastDownGestureAt = 0;
    let accumulatedDownDelta = 0;
    let lastTouchX = null;
    let lastTouchY = null;

    const getScrollRange = () =>
      Math.max(stage.offsetHeight - sticky.offsetHeight, 1);

    const getStageTop = () =>
      window.scrollY + stage.getBoundingClientRect().top;

    const enterHold = (holdY) => {
      holdStateRef.current = "holding";
      holdEnteredAt = performance.now();
      lastDownGestureAt = holdEnteredAt;
      accumulatedDownDelta = 0;
      if (Math.abs(window.scrollY - holdY) > 1) {
        window.scrollTo({ top: holdY, behavior: "instant" });
      }
    };

    const tryAdvanceFromHold = (deltaY, now) => {
      if (deltaY < -JITTER_THRESHOLD_PX) {
        holdStateRef.current = "before";
        return false;
      }
      if (deltaY <= JITTER_THRESHOLD_PX) {
        return true; // Ignore tiny accidental jitter while holding
      }

      const elapsed = now - holdEnteredAt;
      if (elapsed < HOLD_COOLDOWN_MS) {
        lastDownGestureAt = now;
        return true;
      }

      const isNewGesture = now - lastDownGestureAt > GESTURE_GAP_MS;
      accumulatedDownDelta = isNewGesture
        ? deltaY
        : accumulatedDownDelta + deltaY;
      lastDownGestureAt = now;

      if (accumulatedDownDelta >= ACCUMULATED_EXIT_PX) {
        holdStateRef.current = "passed";
        return false;
      }
      return true;
    };

    const updateTransition = () => {
      isTicking = false;
      const stageRect = stage.getBoundingClientRect();
      const scrollRange = getScrollRange();
      const holdY = getStageTop() + scrollRange;
      const currentY = window.scrollY;
      const isBypassingHold = performance.now() < bypassHoldUntilRef.current;

      if (isBypassingHold) {
        if (currentY > holdY + 10) {
          bypassHoldUntilRef.current = 0;
        }
      }

      const clampedTop = stageRect.top;
      const targetProgress = clamp01(-clampedTop / scrollRange);
      currentProgress += (targetProgress - currentProgress) * 0.16;
      if (Math.abs(targetProgress - currentProgress) < 0.0005) {
        currentProgress = targetProgress;
      }
      const p = currentProgress;

      // Beat 1: Headline + particles exit first (0.00 -> 0.34)
      const b1 = easeOutCubic(clamp01(p / 0.34));
      const titleOpacity = 1 - b1;
      const titleY = -26 * b1;

      // Beat 2: Hero background micro-zoom (0.34 -> 0.67)
      const b2 = easeInOutCubic(clamp01((p - 0.34) / 0.33));
      const heroZoom = 1 + 0.08 * b2;

      // Beat 3: Dark curtain and Services title settle (0.34 -> 0.67)
      const b3 = easeInOutCubic(clamp01((p - 0.34) / 0.33));
      const curtainY = 100 - 100 * b3;

      // Beat 4: Services content enters in the final third
      const b4 = easeOutCubic(clamp01((p - 0.67) / 0.33));
      const headingScale = 1.03 - 0.03 * b4;

      sticky.style.setProperty("--hero-title-opacity", titleOpacity.toFixed(3));
      sticky.style.setProperty("--hero-title-y", `${titleY.toFixed(1)}px`);
      sticky.style.setProperty(
        "--hero-particles-opacity",
        titleOpacity.toFixed(3),
      );
      sticky.style.setProperty("--hero-zoom", heroZoom.toFixed(4));
      sticky.style.setProperty("--curtain-y", `${curtainY.toFixed(2)}%`);
      sticky.style.setProperty("--services-heading-opacity", b4.toFixed(3));
      sticky.style.setProperty(
        "--services-heading-scale",
        headingScale.toFixed(4),
      );

      // Beat 5: Services title settles first, then the box bundle enters.
      const shouldEnter = servicesEnteredRef.current ? p >= 0.82 : p >= 0.82;
      if (shouldEnter !== servicesEnteredRef.current) {
        servicesEnteredRef.current = shouldEnter;
        setServicesEntered(shouldEnter);
      }

      if (Math.abs(targetProgress - currentProgress) > 0.0005) {
        scheduleUpdate();
      } else {
        currentProgress = targetProgress;
      }
    };

    const scheduleUpdate = () => {
      if (isTicking) return;
      isTicking = true;
      rafId = window.requestAnimationFrame(updateTransition);
    };

    const handleScroll = () => {
      scheduleUpdate();
    };

    const handleWheel = (event) => {
      if (event.ctrlKey || event.metaKey) return;
      scheduleUpdate();
    };

    const handleTouchStart = (event) => {
      if (event.touches.length === 1) {
        lastTouchX = event.touches[0].clientX;
        lastTouchY = event.touches[0].clientY;
      } else {
        lastTouchX = null;
        lastTouchY = null;
      }
    };

    const handleTouchMove = (event) => {
      if (
        event.touches.length !== 1 ||
        lastTouchX === null ||
        lastTouchY === null
      ) {
        return;
      }
      const currentTouchX = event.touches[0].clientX;
      const currentTouchY = event.touches[0].clientY;
      const deltaX = lastTouchX - currentTouchX;
      const deltaY = lastTouchY - currentTouchY;
      lastTouchX = currentTouchX;
      lastTouchY = currentTouchY;

      if (Math.abs(deltaX) > Math.abs(deltaY)) return;
      scheduleUpdate();
    };

    const handleTouchEnd = () => {
      lastTouchX = null;
      lastTouchY = null;
    };

    const handleKeyDown = (event) => {
      if (holdStateRef.current !== "holding") return;
      if (["ArrowDown", "PageDown", " ", "End"].includes(event.key)) {
        holdStateRef.current = "passed";
      } else if (["ArrowUp", "PageUp", "Home"].includes(event.key)) {
        holdStateRef.current = "before";
      }
    };

    const handleContactLinkClick = (event) => {
      const target = event.target?.closest?.('a[href*="#contact"]');
      if (target) {
        bypassHoldUntilRef.current = performance.now() + 2000;
        holdStateRef.current = "passed";
      }
    };

    if (
      window.location.hash === "#contact" ||
      window.scrollY > getStageTop() + getScrollRange() + 10
    ) {
      holdStateRef.current = "passed";
    }

    updateTransition();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("touchstart", handleTouchStart, {
      passive: true,
    });
    document.addEventListener("touchmove", handleTouchMove, { passive: false });
    document.addEventListener("touchend", handleTouchEnd, { passive: true });
    document.addEventListener("click", handleContactLinkClick, {
      capture: true,
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("touchstart", handleTouchStart);
      document.removeEventListener("touchmove", handleTouchMove);
      document.removeEventListener("touchend", handleTouchEnd);
      document.removeEventListener("click", handleContactLinkClick, {
        capture: true,
      });
    };
  }, [prefersReducedMotion]);

  return (
    <>
      <div className="hero-services-stage" ref={stageRef}>
        <div className="hero-services-sticky" ref={stickyRef}>
          <Hero />
          <div className="hero-curtain" aria-hidden="true" />
          <Services entered={servicesEntered} includeAnchor={false} />
        </div>
        <div id="services" className="services-anchor" aria-hidden="true" />
      </div>
      <Contact />
    </>
  );
}
