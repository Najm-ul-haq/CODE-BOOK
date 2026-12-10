import React, { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Header from "../components/Header.jsx";
import ScrollToTop from "../components/ScrollToTop.jsx";
import "./app.css";

const HomePage = lazy(() => import("../pages/HomePage.jsx"));
const ProductsPage = lazy(() => import("../pages/ProductsPage.jsx"));

export default function App() {
  useEffect(() => {
    const preventPinchWheel = (event) => {
      if (event.ctrlKey || event.metaKey) {
        event.preventDefault();
      }
    };

    const preventMultiTouchZoom = (event) => {
      if (event.touches && event.touches.length > 1) {
        event.preventDefault();
      }
    };

    const preventGestureZoom = (event) => {
      event.preventDefault();
    };

    const preventKeyboardZoom = (event) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        ["+", "-", "=", "_", "0"].includes(event.key)
      ) {
        event.preventDefault();
      }
    };

    const isCopyableLinkTarget = (node) => {
      const element =
        node?.nodeType === Node.ELEMENT_NODE ? node : node?.parentElement;
      if (!element) return false;
      const link = element.closest("a[href]");
      if (!link) return false;
      return !link.matches(".project-card, .header-brand, .header-nav__link");
    };

    const preventNonLinkSelect = (event) => {
      if (!isCopyableLinkTarget(event.target)) {
        event.preventDefault();
      }
    };

    const preventNonLinkCopy = (event) => {
      const selection = window.getSelection();
      const anchorNode = selection?.anchorNode || event.target;
      const focusNode = selection?.focusNode || event.target;
      if (
        !isCopyableLinkTarget(anchorNode) ||
        !isCopyableLinkTarget(focusNode)
      ) {
        event.preventDefault();
      }
    };

    window.addEventListener("wheel", preventPinchWheel, { passive: false });
    window.addEventListener("keydown", preventKeyboardZoom);
    document.addEventListener("selectstart", preventNonLinkSelect);
    document.addEventListener("copy", preventNonLinkCopy);
    document.addEventListener("cut", preventNonLinkCopy);
    document.addEventListener("touchstart", preventMultiTouchZoom, {
      passive: false,
    });
    document.addEventListener("touchmove", preventMultiTouchZoom, {
      passive: false,
    });
    document.addEventListener("gesturestart", preventGestureZoom, {
      passive: false,
    });
    document.addEventListener("gesturechange", preventGestureZoom, {
      passive: false,
    });
    document.addEventListener("gestureend", preventGestureZoom, {
      passive: false,
    });

    return () => {
      window.removeEventListener("wheel", preventPinchWheel);
      window.removeEventListener("keydown", preventKeyboardZoom);
      document.removeEventListener("selectstart", preventNonLinkSelect);
      document.removeEventListener("copy", preventNonLinkCopy);
      document.removeEventListener("cut", preventNonLinkCopy);
      document.removeEventListener("touchstart", preventMultiTouchZoom);
      document.removeEventListener("touchmove", preventMultiTouchZoom);
      document.removeEventListener("gesturestart", preventGestureZoom);
      document.removeEventListener("gesturechange", preventGestureZoom);
      document.removeEventListener("gestureend", preventGestureZoom);
    };
  }, []);

  return (
    <BrowserRouter>
      <ScrollToTop />
      <Header />
      <Suspense fallback={<PageLoading />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/projects/:projectId" element={<ProductsPage />} />
          <Route
            path="/products.html"
            element={<Navigate to="/products" replace />}
          />
          <Route
            path="/next-station.html"
            element={<Navigate to="/projects/next-station" replace />}
          />
          <Route
            path="/zaroorat.html"
            element={<Navigate to="/projects/zaroorat" replace />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

function PageLoading() {
  return (
    <main className="page-loading" aria-busy="true" aria-label="Loading page" />
  );
}
