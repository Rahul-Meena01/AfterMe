import { Outlet } from "react-router-dom";

const MarketingLayout = () => {
  return (
    <div className="min-h-screen">
      <Outlet />
    </div>
  );
};

export default MarketingLayout;
