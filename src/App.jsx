import { Suspense } from "react";
import { Flex, Spin } from "antd";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { routes } from "./config/RouterConfig";
import MainLayout from "./components/layout/index";

const pageFallback = (
  <Flex justify="center" align="center" style={{ minHeight: 320 }}>
    <Spin />
  </Flex>
);

function App() {
  const wildcardRoutes = routes.filter((route) => route.path === "*");
  const routesWithLayout = routes.filter((route) => route.layout !== false && route.path !== "*");
  const routesWithoutLayout = routes.filter((route) => route.layout === false && route.path !== "*");

  return (
    <BrowserRouter>
      <Routes>
        {routesWithLayout.map((route, idx) => (
          <Route
            key={idx}
            path={route.path}
            element={<MainLayout>{route.page}</MainLayout>}
          />
        ))}
        {routesWithoutLayout.map((route, idx) => (
          <Route
            key={`no-layout-${idx}`}
            path={route.path}
            element={
              <Suspense fallback={pageFallback}>{route.page}</Suspense>
            }
          />
        ))}
        {wildcardRoutes.map((route, idx) => (
          <Route
            key={`wildcard-${idx}`}
            path={route.path}
            element={<MainLayout>{route.page}</MainLayout>}
          />
        ))}
      </Routes>
    </BrowserRouter>
  );
}

export default App;
