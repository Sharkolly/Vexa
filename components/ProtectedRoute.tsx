"use client";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/api";
import { useLocation } from "react-router-dom";

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    const checkToken = async () => {
      try {
        const res = await API.get("/user/token-verify", {
          withCredentials: true,
        });

        if (res.status !== 201) {
          localStorage.removeItem("token");
          navigate(`/login?redirect=${encodeURIComponent(pathname)}`);
        }

      } catch (err) {
        if (err) {
          navigate(`/login?redirect=${encodeURIComponent(pathname)}`);
          localStorage.removeItem("token");
        }
      } finally {
        setLoading(false); // done loading
      }
    };

    checkToken();
  }, [navigate]);

  // if (loading) {
  if (loading) return

  return <>{children}</>;
};

export default ProtectedRoute;
